import "./styles.css";
import mapData from "./data/systems.generated.json";
import { initScene } from "./scene/initScene";
import { createGalaxyLayer } from "./scene/layers/galaxyLayer";
import { createGuidesLayer } from "./scene/layers/guidesLayer";
import { createSectorsLayer } from "./scene/layers/sectorsLayer";
import { createSystemsLayer } from "./scene/layers/systemsLayer";
import { createIncursionsLayer } from "./scene/layers/incursionsLayer";
import { createPanel } from "./ui/panel";
import { createFilters } from "./ui/filters";
import { createSearch } from "./ui/search";

const Z_EXAGGERATION = 1.0;
const CAMERA_TRANSITION_SECONDS = 0.55;
const MOBILE_MEDIA_QUERY = "(max-width: 900px)";

const container = document.querySelector("#map-root");
const tooltipEl = document.querySelector("#hover-tooltip");
const incursionToggleEl = document.querySelector("#incursion-toggle");
const guidePlaneSelectEl = document.querySelector("#guide-plane-select");

const isMobile = window.matchMedia(MOBILE_MEDIA_QUERY).matches;
const sceneContext = initScene(container, { isMobile });

const galaxyLayer = createGalaxyLayer();
sceneContext.scene.add(galaxyLayer.group);

const sectorsLayer = createSectorsLayer({ sectors: mapData.sectors });
sceneContext.scene.add(sectorsLayer.group);

const systemsLayer = createSystemsLayer({
  systems: mapData.systems,
  zExaggeration: Z_EXAGGERATION
});
sceneContext.scene.add(systemsLayer.group);

const guidesLayer = createGuidesLayer({
  systems: mapData.systems,
  zExaggeration: Z_EXAGGERATION,
  galacticPlaneNormal: galaxyLayer.galacticPlaneNormal
});
sceneContext.scene.add(guidesLayer.group);

const incursionsLayer = createIncursionsLayer({
  incursions: mapData.incursions,
  zExaggeration: Z_EXAGGERATION
});
sceneContext.scene.add(incursionsLayer.group);

const panel = createPanel({
  nameEl: document.querySelector("#system-name"),
  metaEl: document.querySelector("#system-meta"),
  notesEl: document.querySelector("#system-notes"),
  tagsEl: document.querySelector("#system-tags"),
  statusEl: document.querySelector("#status-line")
});

const filters = createFilters({
  systems: mapData.systems,
  sectorSelectEl: document.querySelector("#sector-filter"),
  statusSelectEl: document.querySelector("#status-filter"),
  onChange: applyFilters
});

const search = createSearch({
  systems: mapData.systems,
  inputEl: document.querySelector("#search-input"),
  optionListEl: document.querySelector("#system-options"),
  buttonEl: document.querySelector("#search-button"),
  onSelect: (system) => {
    const visible = isVisibleByFilters(system, filters.getFilters());
    if (!visible) {
      filters.reset();
    }
    selectSystem(system);
    search.setValue(system.name);
  },
  onMiss: (query) => {
    setStatus(`No match for "${query}".`);
  }
});

let hoveredSystemId = null;
let selectedSystemId = null;
let pointerInsideCanvas = false;
let pointerX = 0;
let pointerY = 0;

let cameraTween = null;

const initialShowIncursions = resolveInitialIncursionState();
incursionToggleEl.checked = initialShowIncursions;
incursionsLayer.setVisible(initialShowIncursions);
persistIncursionState(initialShowIncursions);

const initialGuidePlaneMode = resolveInitialGuidePlaneMode();
guidePlaneSelectEl.value = initialGuidePlaneMode;
guidesLayer.setMode(initialGuidePlaneMode);
galaxyLayer.setGuidePlaneMode(initialGuidePlaneMode);
persistGuidePlaneMode(initialGuidePlaneMode);

incursionToggleEl.addEventListener("change", () => {
  const enabled = incursionToggleEl.checked;
  incursionsLayer.setVisible(enabled);
  persistIncursionState(enabled);
  setStatus(enabled ? "Incursion overlay enabled." : "Incursion overlay hidden.");
});

guidePlaneSelectEl.addEventListener("change", () => {
  const mode = guidePlaneSelectEl.value;
  guidesLayer.setMode(mode);
  galaxyLayer.setGuidePlaneMode(mode);
  persistGuidePlaneMode(mode);
  setStatus(
    mode === "none"
      ? "Projection guides hidden."
      : mode === "strategic"
        ? "Projection guides set to the human strategic sector plane."
        : "Projection guides set to the galactic plane."
  );
});

const canvas = sceneContext.renderer.domElement;
canvas.addEventListener("pointerenter", () => {
  pointerInsideCanvas = true;
});
canvas.addEventListener("pointerleave", () => {
  pointerInsideCanvas = false;
  hoveredSystemId = null;
  systemsLayer.setHover(null);
  hideTooltip();
});
canvas.addEventListener("pointermove", (event) => {
  pointerX = event.clientX;
  pointerY = event.clientY;
  updatePointerNdc(event);
});
canvas.addEventListener("click", (event) => {
  updatePointerNdc(event);
  performSelectionPick();
});

panel.clear();
applyFilters(filters.getFilters());
setStatus(`Loaded ${mapData.systems.length} systems.`);

sceneContext.startRenderLoop((deltaSeconds) => {
  performHoverPick();
  updateCameraTween(deltaSeconds);
});

function applyFilters(activeFilters) {
  systemsLayer.setVisibilityPredicate((system) => isVisibleByFilters(system, activeFilters));
  guidesLayer.setVisibilityPredicate((system) => isVisibleByFilters(system, activeFilters));

  if (selectedSystemId) {
    const selected = systemsLayer.getSystemById(selectedSystemId);
    if (!selected || !isVisibleByFilters(selected, activeFilters)) {
      selectedSystemId = null;
      systemsLayer.setSelected(null);
      panel.clear();
    }
  }

  setStatus(`Showing ${systemsLayer.countVisible()} systems.`);
}

function isVisibleByFilters(system, activeFilters) {
  const sectorMatch = activeFilters.sector === "all" || system.sector === activeFilters.sector;
  const statusMatch = activeFilters.status === "all" || system.status === activeFilters.status;
  return sectorMatch && statusMatch;
}

function performHoverPick() {
  if (!pointerInsideCanvas) {
    return;
  }
  const mesh = pickMeshAtPointer();
  const hoveredSystem = mesh ? systemsLayer.getSystemFromMesh(mesh) : null;
  const nextHoveredId = hoveredSystem?.id ?? null;

  if (nextHoveredId !== hoveredSystemId) {
    hoveredSystemId = nextHoveredId;
    systemsLayer.setHover(nextHoveredId);
  }

  if (hoveredSystem) {
    showTooltip(hoveredSystem, pointerX, pointerY);
  } else {
    hideTooltip();
  }
}

function performSelectionPick() {
  const mesh = pickMeshAtPointer();
  if (!mesh) {
    selectedSystemId = null;
    systemsLayer.setSelected(null);
    panel.clear();
    setStatus("Selection cleared.");
    return;
  }
  const system = systemsLayer.getSystemFromMesh(mesh);
  if (system) {
    selectSystem(system);
  }
}

function selectSystem(system) {
  selectedSystemId = system.id;
  systemsLayer.setSelected(system.id);
  panel.showSystem(system);
  focusCameraOnSystem(system.id);
}

function pickMeshAtPointer() {
  sceneContext.raycaster.setFromCamera(sceneContext.pointer, sceneContext.camera);
  const hits = sceneContext.raycaster.intersectObjects(systemsLayer.getInteractiveMeshes(), false);
  return hits.length > 0 ? hits[0].object : null;
}

function updatePointerNdc(pointerEvent) {
  const bounds = canvas.getBoundingClientRect();
  sceneContext.pointer.x = ((pointerEvent.clientX - bounds.left) / bounds.width) * 2 - 1;
  sceneContext.pointer.y = -((pointerEvent.clientY - bounds.top) / bounds.height) * 2 + 1;
}

function showTooltip(system, clientX, clientY) {
  tooltipEl.hidden = false;
  tooltipEl.style.left = `${clientX}px`;
  tooltipEl.style.top = `${clientY}px`;
  tooltipEl.textContent = `${system.name} | ${system.distanceLy} ly`;
}

function hideTooltip() {
  tooltipEl.hidden = true;
}

function setStatus(text) {
  const statusLine = document.querySelector("#status-line");
  statusLine.textContent = text;
}

function focusCameraOnSystem(systemId) {
  const worldTarget = systemsLayer.getWorldPositionById(systemId);
  if (!worldTarget) {
    return;
  }

  const startPosition = sceneContext.camera.position.clone();
  const startTarget = sceneContext.controls.target.clone();

  const orbitDirection = startPosition.clone().sub(startTarget).normalize();
  const endTarget = worldTarget.clone();
  const endPosition = endTarget.clone().add(orbitDirection.multiplyScalar(230));
  endPosition.y = Math.max(endPosition.y, endTarget.y + 125);

  cameraTween = {
    elapsed: 0,
    duration: CAMERA_TRANSITION_SECONDS,
    startPosition,
    startTarget,
    endPosition,
    endTarget
  };
}

function updateCameraTween(deltaSeconds) {
  if (!cameraTween) {
    return;
  }

  cameraTween.elapsed += deltaSeconds;
  const t = Math.min(1, cameraTween.elapsed / cameraTween.duration);
  const eased = 1 - Math.pow(1 - t, 3);

  sceneContext.camera.position.lerpVectors(
    cameraTween.startPosition,
    cameraTween.endPosition,
    eased
  );
  sceneContext.controls.target.lerpVectors(
    cameraTween.startTarget,
    cameraTween.endTarget,
    eased
  );

  if (t >= 1) {
    cameraTween = null;
  }
}

function resolveInitialIncursionState() {
  const params = new URLSearchParams(window.location.search);
  if (params.has("incursions")) {
    return params.get("incursions") !== "0";
  }
  const saved = window.localStorage.getItem("ttsmap_show_incursions");
  if (saved === "0") {
    return false;
  }
  if (saved === "1") {
    return true;
  }
  return true;
}

function persistIncursionState(enabled) {
  window.localStorage.setItem("ttsmap_show_incursions", enabled ? "1" : "0");
  const url = new URL(window.location.href);
  url.searchParams.set("incursions", enabled ? "1" : "0");
  window.history.replaceState({}, "", url);
}

function resolveInitialGuidePlaneMode() {
  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get("guides");
  if (fromQuery === "strategic" || fromQuery === "galactic" || fromQuery === "none") {
    return fromQuery;
  }
  const saved = window.localStorage.getItem("ttsmap_guide_plane_mode");
  if (saved === "strategic" || saved === "galactic" || saved === "none") {
    return saved;
  }
  return "strategic";
}

function persistGuidePlaneMode(mode) {
  window.localStorage.setItem("ttsmap_guide_plane_mode", mode);
  const url = new URL(window.location.href);
  url.searchParams.set("guides", mode);
  window.history.replaceState({}, "", url);
}

window.addEventListener("beforeunload", () => {
  guidesLayer.dispose();
  systemsLayer.dispose();
  sceneContext.dispose();
});
