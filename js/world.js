import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { ZONES } from "./zones.js";

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1b2034);
  scene.fog = new THREE.FogExp2(0x23263d, 0.014);

  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 200);
  const desiredPos = new THREE.Vector3(...ZONES[0].camPos);
  const desiredTarget = new THREE.Vector3(...ZONES[0].target);
  const currentTarget = desiredTarget.clone();
  camera.position.copy(desiredPos);

  scene.add(new THREE.HemisphereLight(0x9fb0e8, 0x3b2319, 1.1));
  const key = new THREE.DirectionalLight(0xffc285, 1.4);
  key.position.set(14, 24, 16);
  key.castShadow = true;
  scene.add(key);

  // Connected ground plane (no isolated paper cards)
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 140),
    new THREE.MeshStandardMaterial({ color: 0x26293b, roughness: 0.85 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  // Stylized landmark markers (swap any of these with Blender .glb models via GLTFLoader)
  const interactables = [];
  const gltfLoader = new GLTFLoader();

  for (const zone of ZONES) {
    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(5.5, 6, 0.18, 24),
      new THREE.MeshStandardMaterial({ color: 0x38323d, roughness: 0.7 })
    );
    pad.position.set(zone.target[0], 0.09, zone.target[2]);
    pad.receiveShadow = true;
    scene.add(pad);

    for (const obj of zone.objects) {
      const beacon = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.85, 0),
        new THREE.MeshStandardMaterial({ color: 0xd4ff00, emissive: 0x6b8000, roughness: 0.3 })
      );
      beacon.position.set(obj.pos[0], 2.2, obj.pos[2]);
      beacon.userData = { zone, label: obj.label };
      scene.add(beacon);
      interactables.push(beacon);
    }
  }

  // Example hook for a custom Blender prop:
  // gltfLoader.load("./assets/models/streetlight.glb", (gltf) => scene.add(gltf.scene));
  void gltfLoader;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function setZone(index) {
    const z = ZONES[index] ?? ZONES[0];
    desiredPos.set(...z.camPos);
    desiredTarget.set(...z.target);
  }

  function pick(clientX, clientY) {
    pointer.x = (clientX / innerWidth) * 2 - 1;
    pointer.y = -(clientY / innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(interactables, false)[0];
    return hit ? hit.object.userData : null;
  }

  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  }

  function update(time) {
    camera.position.lerp(desiredPos, 0.055);
    currentTarget.lerp(desiredTarget, 0.055);
    camera.lookAt(currentTarget);

    interactables.forEach((m, i) => {
      m.rotation.y = time * 0.0012 + i;
      m.position.y = 2.1 + Math.sin(time * 0.0025 + i) * 0.22;
    });

    renderer.render(scene, camera);
  }

  return { setZone, pick, resize, update };
}
