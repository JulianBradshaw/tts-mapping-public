import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { CSS2DRenderer } from "three/examples/jsm/renderers/CSS2DRenderer.js";

const STARFIELD_COUNT_DESKTOP = 1800;
const STARFIELD_COUNT_MOBILE = 850;

function createStarfield(count) {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);

  for (let i = 0; i < count; i += 1) {
    const radius = 900 + Math.random() * 1200;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const index = i * 3;
    positions[index] = radius * Math.sin(phi) * Math.cos(theta);
    positions[index + 1] = radius * Math.cos(phi);
    positions[index + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }

  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: 0xb9d0ff,
    size: 2,
    transparent: true,
    opacity: 0.65,
    depthWrite: false
  });

  return new THREE.Points(geometry, material);
}

export function initScene(container, { isMobile = false } = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#050816");
  scene.fog = new THREE.FogExp2("#050816", 0.0007);

  const camera = new THREE.PerspectiveCamera(
    56,
    container.clientWidth / container.clientHeight,
    0.1,
    4000
  );
  camera.position.set(0, 420, 700);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isMobile,
    powerPreference: "high-performance"
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.75 : 2.5));
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  const labelRenderer = new CSS2DRenderer();
  labelRenderer.setSize(container.clientWidth, container.clientHeight);
  labelRenderer.domElement.className = "label-layer";
  container.appendChild(labelRenderer.domElement);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.maxPolarAngle = Math.PI / 2.03;
  controls.minDistance = 90;
  controls.maxDistance = 2200;
  controls.target.set(0, 0, 0);
  controls.update();

  const ambientLight = new THREE.AmbientLight(0xffffff, 0.75);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xbad2ff, 0.8);
  keyLight.position.set(260, 420, 180);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xffc688, 0.45);
  rimLight.position.set(-240, 220, -260);
  scene.add(rimLight);

  scene.add(createStarfield(isMobile ? STARFIELD_COUNT_MOBILE : STARFIELD_COUNT_DESKTOP));

  const clock = new THREE.Clock();
  let frameHook = null;

  function animate() {
    const deltaSeconds = clock.getDelta();
    controls.update();
    if (frameHook) {
      frameHook(deltaSeconds);
    }
    renderer.render(scene, camera);
    labelRenderer.render(scene, camera);
  }

  function startRenderLoop(onFrame) {
    frameHook = onFrame ?? null;
    renderer.setAnimationLoop(animate);
  }

  function stopRenderLoop() {
    renderer.setAnimationLoop(null);
  }

  function resize() {
    const width = container.clientWidth;
    const height = container.clientHeight;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height);
    labelRenderer.setSize(width, height);
  }

  window.addEventListener("resize", resize);

  function dispose() {
    stopRenderLoop();
    window.removeEventListener("resize", resize);
    controls.dispose();
    renderer.dispose();
  }

  return {
    scene,
    camera,
    renderer,
    labelRenderer,
    controls,
    raycaster: new THREE.Raycaster(),
    pointer: new THREE.Vector2(),
    startRenderLoop,
    stopRenderLoop,
    resize,
    dispose
  };
}
