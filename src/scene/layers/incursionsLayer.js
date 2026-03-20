import * as THREE from "three";
import { CSS2DObject } from "three/examples/jsm/renderers/CSS2DRenderer.js";

function toWorld(point, zExaggeration) {
  return new THREE.Vector3(point.x, (point.z ?? 0) * zExaggeration, -point.y);
}

function isDashedLineKind(kind) {
  return kind === "alien-offensive" || kind === "human-counteroffensive";
}

function buildLine(incursion, zExaggeration) {
  const points = incursion.points.map((point) => toWorld(point, zExaggeration));
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const baseColor = new THREE.Color(incursion.color);
  const material =
    isDashedLineKind(incursion.kind)
      ? new THREE.LineDashedMaterial({
          color: baseColor,
          dashSize: 10,
          gapSize: 6,
          transparent: true,
          opacity: 0.92
        })
      : new THREE.LineBasicMaterial({
          color: baseColor,
          transparent: true,
          opacity: 0.85
        });
  const line = new THREE.Line(geometry, material);
  if (line.computeLineDistances) {
    line.computeLineDistances();
  }
  return line;
}

function buildConeMesh(incursion, zExaggeration) {
  if (!incursion.cone || !incursion.apexPoint || !incursion.cone.baseCenterPoint) {
    return null;
  }

  const apex = toWorld(incursion.apexPoint, zExaggeration);
  const baseCenter = toWorld(incursion.cone.baseCenterPoint, zExaggeration);
  const axis = new THREE.Vector3().subVectors(baseCenter, apex);
  const height = axis.length();
  if (height <= 0) {
    return null;
  }

  const radius = incursion.cone.baseRadius ?? 100;
  const radialSegments = incursion.cone.radialSegments ?? 24;
  const geometry = new THREE.ConeGeometry(radius, height, radialSegments, 1, true);
  const material = new THREE.MeshBasicMaterial({
    color: new THREE.Color(incursion.color),
    transparent: true,
    opacity: incursion.cone.opacity ?? 0.11,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.copy(apex.clone().add(baseCenter).multiplyScalar(0.5));
  mesh.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, -1, 0),
    axis.clone().normalize()
  );
  return mesh;
}

function buildZoneMesh(incursion, zExaggeration) {
  const coneMesh = buildConeMesh(incursion, zExaggeration);
  if (coneMesh) {
    return coneMesh;
  }

  if (!Array.isArray(incursion.zonePoints) || incursion.zonePoints.length < 3) {
    return null;
  }

  const worldPoints = incursion.zonePoints.map((point) => toWorld(point, zExaggeration));
  const apex = incursion.apexPoint ? toWorld(incursion.apexPoint, zExaggeration) : null;

  const positions = [];
  if (apex) {
    for (let index = 0; index < worldPoints.length; index += 1) {
      const current = worldPoints[index];
      const next = worldPoints[(index + 1) % worldPoints.length];
      positions.push(
        apex.x, apex.y, apex.z,
        current.x, current.y, current.z,
        next.x, next.y, next.z
      );
    }
  } else {
    const centroid = worldPoints
      .reduce((sum, point) => sum.add(point.clone()), new THREE.Vector3())
      .multiplyScalar(1 / worldPoints.length);
    for (let index = 0; index < worldPoints.length; index += 1) {
      const current = worldPoints[index];
      const next = worldPoints[(index + 1) % worldPoints.length];
      positions.push(
        centroid.x, centroid.y, centroid.z,
        current.x, current.y, current.z,
        next.x, next.y, next.z
      );
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  const material = new THREE.MeshBasicMaterial({
    color: new THREE.Color(incursion.color),
    transparent: true,
    opacity: incursion.kind === "major-front" ? 0.11 : 0.1,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  return new THREE.Mesh(geometry, material);
}

function buildLabel(incursion, zExaggeration) {
  if (!Array.isArray(incursion.points) || incursion.points.length < 2) {
    return null;
  }
  const anchorPoint =
    incursion.labelPoint ??
    incursion.points[Math.floor(incursion.points.length / 2)];
  const labelElement = document.createElement("div");
  labelElement.className = `incursion-label ${incursion.kind === "alien-offensive" ? "is-alien" : incursion.kind === "human-counteroffensive" ? "is-human-counter" : ""}`;
  labelElement.textContent = incursion.name;
  const label = new CSS2DObject(labelElement);
  label.position.copy(toWorld(anchorPoint, zExaggeration).add(new THREE.Vector3(0, 8, 0)));
  return label;
}

export function createIncursionsLayer({ incursions, zExaggeration = 1 }) {
  const group = new THREE.Group();
  group.name = "incursions-layer";

  incursions.forEach((incursion) => {
    group.add(buildLine(incursion, zExaggeration));
    const zoneMesh = buildZoneMesh(incursion, zExaggeration);
    if (zoneMesh) {
      group.add(zoneMesh);
    }
    const label = buildLabel(incursion, zExaggeration);
    if (label) {
      group.add(label);
    }
  });

  return {
    group,
    setVisible(isVisible) {
      group.visible = isVisible;
    }
  };
}
