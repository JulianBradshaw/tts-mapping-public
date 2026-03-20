import * as THREE from "three";
import { CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";

const STATUS_STYLE = {
  core: { color: 0xffd166, radius: 4.9, opacity: 1 },
  settled: { color: 0x66cc66, radius: 3.6, opacity: 1 },
  warfront: { color: 0xff9933, radius: 3.8, opacity: 1 },
  "deep-frontier": { color: 0xff4422, radius: 3.9, opacity: 1 },
  conquered: { color: 0x9944cc, radius: 4.2, opacity: 1 },
  facility: { color: 0x6699ff, radius: 3.6, opacity: 1 }
};

function storyToWorld(system, zExaggeration) {
  return new THREE.Vector3(system.x, system.z * zExaggeration, -system.y);
}

function makeLabelElement(system) {
  const labelEl = document.createElement("div");
  labelEl.className = `system-label ${system.isMajorLabel ? "is-major" : ""}`;
  labelEl.textContent = system.name;
  return labelEl;
}

export function createSystemsLayer({ systems, zExaggeration = 1 }) {
  const group = new THREE.Group();
  group.name = "systems-layer";

  const records = systems.map((system) => {
    const style = STATUS_STYLE[system.status] ?? STATUS_STYLE.settled;
    const material = new THREE.MeshStandardMaterial({
      color: style.color,
      emissive: style.color,
      emissiveIntensity: 0.28,
      transparent: style.opacity < 1,
      opacity: style.opacity,
      roughness: 0.36,
      metalness: 0.14
    });

    const mesh = new THREE.Mesh(new THREE.SphereGeometry(style.radius, 18, 14), material);
    const worldPosition = storyToWorld(system, zExaggeration);
    mesh.position.copy(worldPosition);
    mesh.userData.system = system;
    mesh.userData.defaultScale = 1;
    mesh.userData.radius = style.radius;

    const labelEl = makeLabelElement(system);
    if (!system.isMajorLabel) {
      labelEl.classList.add("is-hidden");
    }

    const labelObject = new CSS2DObject(labelEl);
    labelObject.position.set(0, style.radius + 7, 0);
    mesh.add(labelObject);

    group.add(mesh);
    return {
      mesh,
      material,
      style,
      system,
      labelEl,
      worldPosition,
      isVisible: true
    };
  });

  let hoveredId = null;
  let selectedId = null;

  function updateRecordVisual(record) {
    const isHovered = record.system.id === hoveredId;
    const isSelected = record.system.id === selectedId;
    const isHighlighted = isHovered || isSelected;

    const baseScale = isSelected ? 1.5 : isHovered ? 1.3 : 1;
    record.mesh.scale.setScalar(baseScale);
    record.material.emissiveIntensity = isHighlighted ? 0.74 : 0.28;

    const shouldShowLabel =
      record.isVisible && (record.system.isMajorLabel || isHovered || isSelected);
    record.labelEl.classList.toggle("is-hidden", !shouldShowLabel);
  }

  function updateAllVisuals() {
    records.forEach(updateRecordVisual);
  }

  function setHover(systemId) {
    hoveredId = systemId ?? null;
    updateAllVisuals();
  }

  function setSelected(systemId) {
    selectedId = systemId ?? null;
    updateAllVisuals();
  }

  function getInteractiveMeshes() {
    return records.filter((record) => record.mesh.visible).map((record) => record.mesh);
  }

  function setVisibilityPredicate(predicate) {
    records.forEach((record) => {
      const shouldShow = predicate(record.system);
      record.isVisible = shouldShow;
      record.mesh.visible = shouldShow;
      record.labelEl.classList.toggle("is-hidden", !shouldShow || !record.system.isMajorLabel);
    });
    updateAllVisuals();
  }

  function getSystemFromMesh(mesh) {
    return mesh?.userData?.system ?? null;
  }

  function getSystemById(systemId) {
    const record = records.find((candidate) => candidate.system.id === systemId);
    return record?.system ?? null;
  }

  function getWorldPositionById(systemId) {
    const record = records.find((candidate) => candidate.system.id === systemId);
    return record ? record.worldPosition.clone() : null;
  }

  function countVisible() {
    return records.filter((record) => record.isVisible).length;
  }

  function dispose() {
    records.forEach((record) => {
      record.mesh.geometry.dispose();
      record.material.dispose();
    });
  }

  return {
    group,
    setHover,
    setSelected,
    getInteractiveMeshes,
    setVisibilityPredicate,
    getSystemFromMesh,
    getSystemById,
    getWorldPositionById,
    countVisible,
    dispose
  };
}
