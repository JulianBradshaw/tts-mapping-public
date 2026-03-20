import * as THREE from "three";

const STATUS_COLOR = {
  core: 0xffd166,
  settled: 0x66cc66,
  warfront: 0xff9933,
  "deep-frontier": 0xff4422,
  conquered: 0x9944cc,
  facility: 0x6699ff
};

function storyToWorld(system, zExaggeration) {
  return new THREE.Vector3(system.x, system.z * zExaggeration, -system.y);
}

function projectToPlane(worldPoint, planeNormal) {
  return worldPoint.clone().sub(
    planeNormal.clone().multiplyScalar(worldPoint.dot(planeNormal))
  );
}

export function createGuidesLayer({ systems, zExaggeration = 1, galacticPlaneNormal }) {
  const group = new THREE.Group();
  group.name = "guides-layer";

  const galacticNormal = galacticPlaneNormal.clone().normalize();
  const strategicNormal = new THREE.Vector3(0, 1, 0);

  const records = systems.map((system) => {
    const worldPosition = storyToWorld(system, zExaggeration);
    const color = STATUS_COLOR[system.status] ?? 0x8ca2bd;

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute([
        worldPosition.x, worldPosition.y, worldPosition.z,
        worldPosition.x, worldPosition.y, worldPosition.z
      ], 3)
    );

    const line = new THREE.Line(
      geometry,
      new THREE.LineBasicMaterial({
        color,
        transparent: true,
        opacity: 0.28
      })
    );
    line.visible = false;

    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(1.8, 10, 8),
      new THREE.MeshBasicMaterial({
        color,
        transparent: true,
        opacity: 0.3,
        depthWrite: false
      })
    );
    marker.visible = false;

    group.add(line);
    group.add(marker);

    return {
      system,
      worldPosition,
      line,
      marker,
      isVisible: true
    };
  });

  let mode = "none";

  function getPlaneNormal() {
    if (mode === "strategic") {
      return strategicNormal;
    }
    if (mode === "galactic") {
      return galacticNormal;
    }
    return null;
  }

  function updateGuide(record, planeNormal) {
    const shouldShow = record.isVisible && planeNormal;
    record.line.visible = Boolean(shouldShow);
    record.marker.visible = Boolean(shouldShow);

    if (!shouldShow) {
      return;
    }

    const projected = projectToPlane(record.worldPosition, planeNormal);
    const positions = record.line.geometry.getAttribute("position");
    positions.setXYZ(0, record.worldPosition.x, record.worldPosition.y, record.worldPosition.z);
    positions.setXYZ(1, projected.x, projected.y, projected.z);
    positions.needsUpdate = true;
    record.marker.position.copy(projected);
  }

  function updateAllGuides() {
    const planeNormal = getPlaneNormal();
    records.forEach((record) => updateGuide(record, planeNormal));
  }

  function setMode(nextMode) {
    mode = nextMode ?? "none";
    updateAllGuides();
  }

  function setVisibilityPredicate(predicate) {
    records.forEach((record) => {
      record.isVisible = predicate(record.system);
    });
    updateAllGuides();
  }

  function dispose() {
    records.forEach((record) => {
      record.line.geometry.dispose();
      record.line.material.dispose();
      record.marker.geometry.dispose();
      record.marker.material.dispose();
    });
  }

  return {
    group,
    setMode,
    setVisibilityPredicate,
    dispose
  };
}
