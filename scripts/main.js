import * as THREE from "three";
import { createWorld } from "./world.js";
import { createCameraController } from "./camera.js";
import { createNavigation } from "./navigation.js";

const mount = document.querySelector("#world");
const scene = new THREE.Scene();
scene.background = new THREE.Color("#2a293d");
scene.fog = new THREE.Fog("#2a293d", 16, 42);

const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 100);
camera.position.set(1.2, 2.7, 8.6);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
mount.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight("#c7b8d8", "#4d3228", 1.65));
const sun = new THREE.DirectionalLight("#ffd4a3", 2.1);
sun.position.set(-6, 11, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

const world = createWorld(scene);
const cameraController = createCameraController(camera, renderer.domElement);
const nav = createNavigation({ camera: cameraController });

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

function findTarget(o) {
  while (o) {
    if (o.userData?.interactive) return o;
    o = o.parent;
  }
  return null;
}

renderer.domElement.addEventListener("pointerdown", (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener("pointermove", (e) => {
  const r = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
});

renderer.domElement.addEventListener("click", (e) => {
  // Ignore clicks that were actually drag-orbits
  if (Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y) > 6) return;
  raycaster.setFromCamera(pointer, camera);
  for (const hit of raycaster.intersectObjects(world.children, true)) {
    const target = findTarget(hit.object);
    if (target) {
      nav.enter();
      nav.open(target.userData.interactive);
      break;
    }
  }
});

const clock = new THREE.Clock();
function animate(time) {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;
  world.userData.update?.(elapsed, dt);
  cameraController.update(time);
  renderer.render(scene, camera);
}
requestAnimationFrame(animate);

function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
}
window.addEventListener("resize", resize);

document.querySelector("#year").textContent = `© ${new Date().getFullYear()} SIDENOTE`;
window.addEventListener("load", () =>
  setTimeout(() => document.querySelector("#loading-screen")?.classList.add("done"), 650)
);
