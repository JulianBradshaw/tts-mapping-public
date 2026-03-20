import * as THREE from "three";
import { CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";

const RING_RADII = [100, 200, 300, 400];
const BOUNDARY_RADIUS = 404;
const LABEL_RADIUS = 408;
const LABEL_ELEVATION_DEG = 34;

function toWorldFromPolar(radius, angleDeg) {
  const radians = THREE.MathUtils.degToRad(angleDeg);
  const x = radius * Math.sin(radians);
  const storyY = radius * Math.cos(radians);
  const z = -storyY;
  return new THREE.Vector3(x, 0, z);
}

function toWorldFromSector(radius, angleDeg, elevationDeg = 0) {
  const azimuth = THREE.MathUtils.degToRad(angleDeg);
  const elevation = THREE.MathUtils.degToRad(elevationDeg);
  const planarRadius = radius * Math.cos(elevation);
  const x = planarRadius * Math.sin(azimuth);
  const storyY = planarRadius * Math.cos(azimuth);
  const z = -storyY;
  const y = radius * Math.sin(elevation);
  return new THREE.Vector3(x, y, z);
}

function createRing(radius) {
  const points = [];
  const step = 64;
  for (let i = 0; i <= step; i += 1) {
    const angle = (i / step) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
  }

  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material =
    radius === 400
      ? new THREE.LineDashedMaterial({
          color: 0x5d6b7f,
          dashSize: 14,
          gapSize: 6,
          transparent: true,
          opacity: 0.9
        })
      : new THREE.LineDashedMaterial({
          color: 0x3f4f66,
          dashSize: 6,
          gapSize: 7,
          transparent: true,
          opacity: 0.8
        });

  const line = new THREE.Line(geometry, material);
  line.computeLineDistances();
  return line;
}

function createCircleShell(radius) {
  return new THREE.Mesh(
    new THREE.SphereGeometry(radius, 48, 28),
    new THREE.MeshBasicMaterial({
      color: 0x84a9d9,
      wireframe: true,
      transparent: true,
      opacity: 0.035
    })
  );
}

function createBoundaryGreatCircle(angleDeg) {
  const equatorDirection = toWorldFromSector(1, angleDeg, 0).normalize();
  const north = new THREE.Vector3(0, 1, 0);
  const points = [];
  const steps = 192;

  for (let index = 0; index <= steps; index += 1) {
    const theta = (index / steps) * Math.PI * 2;
    const point = north
      .clone()
      .multiplyScalar(Math.cos(theta))
      .add(equatorDirection.clone().multiplyScalar(Math.sin(theta)))
      .multiplyScalar(BOUNDARY_RADIUS);
    points.push(point);
  }

  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineDashedMaterial({
    color: 0x3b485c,
    dashSize: 5,
    gapSize: 8,
    transparent: true,
    opacity: 0.75
  });
  const line = new THREE.Line(geometry, material);
  line.computeLineDistances();
  return line;
}

function createBoundarySpoke(angleDeg) {
  const end = toWorldFromPolar(BOUNDARY_RADIUS, angleDeg);
  const geometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0, 0, 0),
    end
  ]);
  const material = new THREE.LineDashedMaterial({
    color: 0x3b485c,
    dashSize: 5,
    gapSize: 8,
    transparent: true,
    opacity: 0.42
  });
  const line = new THREE.Line(geometry, material);
  line.computeLineDistances();
  return line;
}

function createLabel(text, className) {
  const element = document.createElement("div");
  element.className = className;
  element.textContent = text;
  return new CSS2DObject(element);
}

export function createSectorsLayer({ sectors }) {
  const group = new THREE.Group();
  group.name = "sectors-layer";

  const shell = createCircleShell(400);
  group.add(shell);

  RING_RADII.forEach((radius) => {
    group.add(createRing(radius));
    const ringLabel = createLabel(
      `${radius} ly${radius === 400 ? " frontier" : ""}`,
      "ring-label"
    );
    ringLabel.position.copy(toWorldFromPolar(radius, 135));
    group.add(ringLabel);
  });

  const boundaryAngles = [...new Set(
  sectors
    .filter((sector) => Number.isFinite(sector.angleStartDeg))
    .filter((sector) => sector.type === "human")
    .map((sector) => sector.angleStartDeg)
  )].sort((left, right) => left - right);

  boundaryAngles.forEach((angle) => {
    group.add(createBoundaryGreatCircle(angle));
    group.add(createBoundarySpoke(angle));
  });

  const equator = new THREE.Mesh(
    new THREE.TorusGeometry(400, 0.38, 12, 128),
    new THREE.MeshBasicMaterial({
      color: 0x4d5f79,
      transparent: true,
      opacity: 0.3
    })
  );
  equator.rotation.x = Math.PI / 2;
  group.add(equator);

  const strategicLabel = createLabel("Human Strategic Sector Plane", "plane-label");
  strategicLabel.position.copy(new THREE.Vector3(0, 0, 428));
  group.add(strategicLabel);

  sectors
    .filter((sector) => Number.isFinite(sector.angleCenterDeg))
    .forEach((sector) => {
      const label = createLabel(
        sector.name,
        `sector-label ${sector.type === "alien" ? "is-alien" : sector.hemisphere === "lower" ? "is-lower" : "is-upper"}`
      );
      const radius = sector.type === "alien" ? 455 : LABEL_RADIUS;
      const elevationDeg =
        sector.hemisphere === "lower"
          ? sector.type === "alien" ? -24 : -LABEL_ELEVATION_DEG
          : sector.type === "alien" ? 18 : LABEL_ELEVATION_DEG;
      label.position.copy(toWorldFromSector(radius, sector.angleCenterDeg, elevationDeg));
      group.add(label);
    });

  return { group };
}
