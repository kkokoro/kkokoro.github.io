import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { ZONES } from "./zones.js";

function makeAwningTex() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 64;
  const g = c.getContext("2d");
  for (let i = 0; i < 8; i++) {
    g.fillStyle = i % 2 === 0 ? "#c44536" : "#efe6d8";
    g.fillRect(i * 32, 0, 33, 64);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1b2034);
  scene.fog = new THREE.FogExp2(0x23263d, 0.014);

  const camera = new THREE.PerspectiveCamera(42, innerWidth / innerHeight, 0.1, 220);
  const desiredPos = new THREE.Vector3(...ZONES[0].camPos);
  const desiredTarget = new THREE.Vector3(...ZONES[0].target);
  const currentTarget = desiredTarget.clone();
  camera.position.copy(desiredPos);

  scene.add(new THREE.HemisphereLight(0x9fb0e8, 0x3b2319, 1.15));
  const key = new THREE.DirectionalLight(0xffc285, 1.45);
  key.position.set(14, 24, 18);
  key.castShadow = true;
  scene.add(key);

  const warmCafeLight = new THREE.PointLight(0xffb55c, 8, 16, 1.6);
  warmCafeLight.position.set(0, 2.4, 2.6);
  scene.add(warmCafeLight);

  // Continuous street + sidewalk
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 120),
    new THREE.MeshStandardMaterial({ color: 0x20222f, roughness: 0.32, metalness: 0.25 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.y = -0.18;
  road.receiveShadow = true;
  scene.add(road);

  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(110, 0.32, 6.2),
    new THREE.MeshStandardMaterial({ color: 0x454654, roughness: 0.78 })
  );
  sidewalk.position.set(0, -0.02, 0.8);
  sidewalk.receiveShadow = true;
  scene.add(sidewalk);

  const awningMat = new THREE.MeshStandardMaterial({ map: makeAwningTex(), roughness: 0.75 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x252a3d, roughness: 0.65 });
  const plasterMat = new THREE.MeshStandardMaterial({ color: 0x6b584b, roughness: 0.86 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5f351e, roughness: 0.65 });

  const interactables = [];
  let doorPivot = null;
  let doorTarget = 0.75;
  let doorCurrent = 0.75;

  const zoneConfigs = [
    { idx: 0, x: 0, z: -1.4, w: 7.4, h: 3.6, color: 0x4b3328, glow: 0xffc670, kind: "cafe" },
    { idx: 1, x: 16, z: -2.0, w: 7.2, h: 4.5, color: 0x3b2c2d, glow: 0xff5a46, kind: "studio" },
    { idx: 2, x: -16, z: -2.0, w: 7.2, h: 4.4, color: 0x484252, glow: 0xffcf88, kind: "apt" },
    { idx: 3, x: 0, z: -22, w: 9.0, h: 4.2, color: 0x2c3042, glow: 0xe8e1d5, kind: "gallery" },
    { idx: 4, x: 18, z: -22, w: 8.6, h: 4.2, color: 0x232533, glow: 0xd4ff00, kind: "cinema" },
    { idx: 5, x: -18, z: -22, w: 8.2, h: 4.0, color: 0x3f3632, glow: 0xffa878, kind: "about" }
  ];

  zoneConfigs.forEach((cfg) => {
    const zData = ZONES[cfg.idx];
    const bldg = new THREE.Group();
    bldg.position.set(cfg.x, 0.14, cfg.z);

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(cfg.w, cfg.h, 3.6),
      new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.85 })
    );
    body.position.y = cfg.h / 2;
    body.castShadow = true;
    body.receiveShadow = true;
    bldg.add(body);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(cfg.w + 0.7, 0.35, 4.2), roofMat);
    roof.position.set(0, cfg.h + 0.15, 0.1);
    roof.rotation.x = 0.08;
    bldg.add(roof);

    const win = new THREE.Mesh(
      new THREE.PlaneGeometry(cfg.w * 0.56, 1.75),
      new THREE.MeshStandardMaterial({ color: cfg.glow, emissive: cfg.glow, emissiveIntensity: 0.75, roughness: 0.2 })
    );
    win.position.set(-cfg.w * 0.12, 1.75, 1.83);
    win.userData = { zone: zData, label: zData.objects[0]?.label ?? zData.name };
    bldg.add(win);
    interactables.push(win);

    if (cfg.kind === "cafe") {
      const awning = new THREE.Mesh(new THREE.BoxGeometry(cfg.w + 0.2, 0.14, 1.45), awningMat);
      awning.position.set(0, 3.05, 2.25);
      awning.rotation.x = 0.34;
      bldg.add(awning);

      doorPivot = new THREE.Group();
      doorPivot.position.set(2.1, 0, 1.84);
      const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.35, 0.12), woodMat);
      leaf.position.set(0.58, 1.18, 0);
      doorPivot.add(leaf);
      bldg.add(doorPivot);
    }

    if (cfg.kind === "studio") {
      const upper = new THREE.Mesh(new THREE.BoxGeometry(cfg.w, 1.6, 3.3), plasterMat);
      upper.position.set(0, cfg.h + 0.8, 0);
      bldg.add(upper);
    }

    scene.add(bldg);
  });

  const gltfLoader = new GLTFLoader();
  void gltfLoader;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerX = 0;
  let pointerY = 0;

  addEventListener("pointermove", (e) => {
    pointerX = (e.clientX / innerWidth - 0.5) * 2;
    pointerY = (e.clientY / innerHeight - 0.5) * 2;
  }, { passive: true });

  function setZone(index) {
    const z = ZONES[index] ?? ZONES[0];
    desiredPos.set(...z.camPos);
    desiredTarget.set(...z.target);
    if (index === 0) doorTarget = doorTarget > 0.35 ? 0.0 : 0.85;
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
    if (doorPivot) {
      doorCurrent += (doorTarget - doorCurrent) * 0.08;
      doorPivot.rotation.y = -doorCurrent * 1.15;
    }

    const goalPos = desiredPos.clone();
    goalPos.x += pointerX * 0.85;
    goalPos.y += -pointerY * 0.35;

    camera.position.lerp(goalPos, 0.055);
    currentTarget.lerp(desiredTarget, 0.055);
    camera.lookAt(currentTarget);

    warmCafeLight.intensity = 8 + Math.sin(time * 0.003) * 0.6;
    renderer.render(scene, camera);
  }

  return { setZone, pick, resize, update };
}
