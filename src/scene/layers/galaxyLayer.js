import * as THREE from "three";
import { CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";

const MAP_RA_ZERO_DEG = 284.06;
const GALACTIC_NORTH_RA_DEG = 192.85948;
const GALACTIC_NORTH_DEC_DEG = 27.12825;
const GALACTIC_CORE_RA_DEG = 266.4051;
const GALACTIC_CORE_DEC_DEG = -28.936175;

const HUMAN_SPACE_RADIUS = 400;
const GALACTIC_HALF_THICKNESS_LY = 650;
const GALACTIC_GUIDE_RADIUS = 1850;
const GALACTIC_FILL_OUTER_RADIUS = 1750;
const GALACTIC_FILL_INNER_RADIUS = 470;
const GALACTIC_CORE_LINE_START = 460;
const GALACTIC_CORE_LINE_END = 1500;
const INNER_PLANE_RING_RADII = [100, 200, 300, 400];

function equatorialToStoryUnit(raDeg, decDeg) {
  const raZero = THREE.MathUtils.degToRad(MAP_RA_ZERO_DEG);
  const ra = THREE.MathUtils.degToRad(raDeg);
  const dec = THREE.MathUtils.degToRad(decDeg);
  const deltaRa = ra - raZero;

  return new THREE.Vector3(
    Math.cos(dec) * Math.sin(deltaRa),
    Math.cos(dec) * Math.cos(deltaRa),
    Math.sin(dec)
  );
}

function storyToWorld(vector) {
  return new THREE.Vector3(vector.x, vector.z, -vector.y);
}

function createLabel(text, className) {
  const element = document.createElement("div");
  element.className = className;
  element.textContent = text;
  return new CSS2DObject(element);
}

function createPlaneCircle({ radius, normal, offset = 0, color, opacity, dashSize, gapSize }) {
  const points = [];
  const steps = 192;
  for (let index = 0; index <= steps; index += 1) {
    const theta = (index / steps) * Math.PI * 2;
    points.push(new THREE.Vector3(
      Math.cos(theta) * radius,
      Math.sin(theta) * radius,
      0
    ));
  }

  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineDashedMaterial({
    color,
    dashSize,
    gapSize,
    transparent: true,
    opacity
  });
  const line = new THREE.Line(geometry, material);
  line.computeLineDistances();
  line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal.clone().normalize());
  line.position.copy(normal.clone().normalize().multiplyScalar(offset));
  return line;
}

function createPlaneAnnulus({ innerRadius, outerRadius, normal, color, opacity }) {
  const geometry = new THREE.RingGeometry(innerRadius, outerRadius, 96);
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal.clone().normalize());
  return mesh;
}

function createPlaneDisc({ radius, normal, color, opacity }) {
  const geometry = new THREE.CircleGeometry(radius, 96);
  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal.clone().normalize());
  return mesh;
}

function createCoreBearingLine(direction) {
  const points = [
    direction.clone().multiplyScalar(GALACTIC_CORE_LINE_START),
    direction.clone().multiplyScalar(GALACTIC_CORE_LINE_END)
  ];
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineDashedMaterial({
    color: 0x9c7f4b,
    dashSize: 16,
    gapSize: 10,
    transparent: true,
    opacity: 0.38
  });
  const line = new THREE.Line(geometry, material);
  line.computeLineDistances();
  return line;
}

export function createGalaxyLayer() {
  const group = new THREE.Group();
  group.name = "galaxy-layer";

  const galacticNorth = storyToWorld(
    equatorialToStoryUnit(GALACTIC_NORTH_RA_DEG, GALACTIC_NORTH_DEC_DEG)
  ).normalize();
  const galacticCore = storyToWorld(
    equatorialToStoryUnit(GALACTIC_CORE_RA_DEG, GALACTIC_CORE_DEC_DEG)
  ).normalize();

  const planeAnnulus = createPlaneAnnulus({
    innerRadius: GALACTIC_FILL_INNER_RADIUS,
    outerRadius: GALACTIC_FILL_OUTER_RADIUS,
    normal: galacticNorth,
    color: 0x5576a5,
    opacity: 0.018
  });
  group.add(planeAnnulus);

  const emphasisGroup = new THREE.Group();
  emphasisGroup.name = "galactic-plane-emphasis";
  emphasisGroup.visible = false;

  const innerPlaneDisc = createPlaneDisc({
    radius: HUMAN_SPACE_RADIUS,
    normal: galacticNorth,
    color: 0x6f93bf,
    opacity: 0.085
  });
  emphasisGroup.add(innerPlaneDisc);

  INNER_PLANE_RING_RADII.forEach((radius, index) => {
    emphasisGroup.add(createPlaneCircle({
      radius,
      normal: galacticNorth,
      color: index === INNER_PLANE_RING_RADII.length - 1 ? 0x8ab0df : 0x6f93bf,
      opacity: index === INNER_PLANE_RING_RADII.length - 1 ? 0.26 : 0.18,
      dashSize: 7,
      gapSize: 6
    }));
  });

  group.add(emphasisGroup);

  group.add(createPlaneCircle({
    radius: GALACTIC_GUIDE_RADIUS,
    normal: galacticNorth,
    color: 0x5f7fa9,
    opacity: 0.1,
    dashSize: 14,
    gapSize: 10
  }));

  group.add(createPlaneCircle({
    radius: GALACTIC_GUIDE_RADIUS,
    normal: galacticNorth,
    offset: GALACTIC_HALF_THICKNESS_LY,
    color: 0x3e5577,
    opacity: 0.055,
    dashSize: 8,
    gapSize: 14
  }));

  group.add(createPlaneCircle({
    radius: GALACTIC_GUIDE_RADIUS,
    normal: galacticNorth,
    offset: -GALACTIC_HALF_THICKNESS_LY,
    color: 0x3e5577,
    opacity: 0.055,
    dashSize: 8,
    gapSize: 14
  }));

  const frontierCircle = createPlaneCircle({
    radius: HUMAN_SPACE_RADIUS,
    normal: galacticNorth,
    color: 0x5f7fa9,
    opacity: 0.065,
    dashSize: 7,
    gapSize: 10
  });
  group.add(frontierCircle);

  const coreBearing = createCoreBearingLine(galacticCore);
  group.add(coreBearing);

  const coreLabel = createLabel("Galactic Core", "galaxy-label is-core");
  coreLabel.position.copy(
    galacticCore.clone().multiplyScalar(GALACTIC_CORE_LINE_END + 110)
      .add(galacticNorth.clone().multiplyScalar(-18))
  );
  group.add(coreLabel);

  const thicknessLabel = createLabel("Galactic Plane / Disk +/-650 ly", "galaxy-label");
  thicknessLabel.position.copy(
    galacticNorth.clone().multiplyScalar(GALACTIC_HALF_THICKNESS_LY + 28)
      .add(new THREE.Vector3(0, 0, -260))
  );
  group.add(thicknessLabel);

  return {
    group,
    galacticPlaneNormal: galacticNorth.clone(),
    setGuidePlaneMode(mode) {
      emphasisGroup.visible = mode === "galactic";
    }
  };
}
