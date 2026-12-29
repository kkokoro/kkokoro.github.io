import * as THREE from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { ZONES } from "./zones.js";

function makeSkyTexture() {
  const c = document.createElement("canvas");
  c.width = 16;
  c.height = 512;
  const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, "#242c44");
  grad.addColorStop(0.38, "#565a78");
  grad.addColorStop(0.68, "#9b767c");
  grad.addColorStop(1.0, "#d89c7e");
  g.fillStyle = grad;
  g.fillRect(0, 0, 16, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSignTexture(title, sub, bg, fg, glow) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const g = c.getContext("2d");

  const panel = g.createLinearGradient(0, 0, 0, 256);
  panel.addColorStop(0, bg[0]);
  panel.addColorStop(1, bg[1]);
  g.fillStyle = panel;
  g.fillRect(0, 0, 1024, 256);

  // Weathered border & subtle paint grain
  g.strokeStyle = "rgba(255, 224, 190, 0.28)";
  g.lineWidth = 10;
  g.strokeRect(14, 14, 996, 228);

  g.save();
  g.shadowColor = glow;
  g.shadowBlur = 28;
  g.fillStyle = fg;
  g.font = "italic 600 118px 'Instrument Serif', Georgia, serif";
  g.textBaseline = "middle";
  g.fillText(title, 58, 128);
  g.restore();

  if (sub) {
    g.fillStyle = "rgba(244, 236, 223, 0.78)";
    g.font = "700 28px 'JetBrains Mono', monospace";
    g.fillText(sub, 64, 212);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWindowTexture(accent = "#ff9d5c") {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");

  const bg = g.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, "#5c7d78");
  bg.addColorStop(0.55, "#c98b63");
  bg.addColorStop(1, "#4e342c");
  g.fillStyle = bg;
  g.fillRect(0, 0, 512, 512);

  // Interior shelves, counter silhouette & posters
  g.fillStyle = "rgba(25, 19, 24, 0.45)";
  g.fillRect(0, 385, 512, 127);
  g.fillRect(42, 150, 86, 118);
  g.fillRect(342, 118, 112, 148);

  g.fillStyle = accent;
  g.globalAlpha = 0.72;
  g.fillRect(54, 164, 62, 42);
  g.fillRect(356, 134, 84, 54);
  g.globalAlpha = 1;

  // Diagonal dusk glass sheen
  g.fillStyle = "rgba(255, 236, 210, 0.14)";
  g.beginPath();
  g.moveTo(80, 0);
  g.lineTo(190, 0);
  g.lineTo(70, 512);
  g.lineTo(-40, 512);
  g.closePath();
  g.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAsphaltTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const g = c.getContext("2d");
  g.fillStyle = "#2d2633";
  g.fillRect(0, 0, 1024, 512);

  const pools = [
    [220, 150, 240, 75, "rgba(255, 154, 96, 0.34)"],
    [540, 120, 280, 68, "rgba(255, 198, 145, 0.28)"],
    [820, 185, 210, 82, "rgba(145, 130, 185, 0.25)"],
    [410, 310, 340, 95, "rgba(255, 132, 92, 0.22)"]
  ];
  for (const [x, y, rx, ry, col] of pools) {
    const gr = g.createRadialGradient(x, y, 6, x, y, rx);
    gr.addColorStop(0, col);
    gr.addColorStop(1, "rgba(0, 0, 0, 0)");
    g.save();
    g.translate(x, y);
    g.scale(1, ry / rx);
    g.fillStyle = gr;
    g.beginPath();
    g.arc(0, 0, rx, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  for (let i = 0; i < 900; i++) {
    g.fillStyle = i % 2 ? "rgba(255, 225, 200, 0.04)" : "rgba(12, 10, 18, 0.08)";
    g.fillRect(Math.random() * 1024, Math.random() * 512, 14 + Math.random() * 34, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addTileCourse(parent, width, depth, y, z, tilt = 0.24) {
  const group = new THREE.Group();
  group.position.set(0, y, z);
  group.rotation.x = tilt;

  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.35, 0.16, depth),
    new THREE.MeshStandardMaterial({ color: 0x26293b, roughness: 0.75 })
  );
  group.add(backing);

  const count = Math.max(10, Math.floor(width / 0.34));
  const ribGeo = new THREE.CylinderGeometry(0.11, 0.13, depth * 0.96, 8);
  ribGeo.rotateX(Math.PI / 2);
  const ribMat = new THREE.MeshStandardMaterial({ color: 0x4a5068, roughness: 0.5, metalness: 0.2 });
  const inst = new THREE.InstancedMesh(ribGeo, ribMat, count);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < count; i++) {
    const x = -width / 2 + (i + 0.5) * (width / count);
    dummy.position.set(x, 0.08, 0);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  group.add(inst);
  parent.add(group);
}

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x4b4256, 0.017);

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(95, 24, 24),
    new THREE.MeshBasicMaterial({ map: makeSkyTexture(), side: THREE.BackSide, fog: false })
  );
  scene.add(sky);

  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 220);
  const desiredPos = new THREE.Vector3(...ZONES[0].camPos);
  const desiredTarget = new THREE.Vector3(...ZONES[0].target);
  const currentTarget = desiredTarget.clone();
  camera.position.copy(desiredPos);

  // Bloom pass for warm dusk signage & bulbs
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.42, 0.65, 0.72);
  composer.addPass(bloom);

  scene.add(new THREE.HemisphereLight(0xc4b5d8, 0x4d2d24, 1.15));
  const sun = new THREE.DirectionalLight(0xffb580, 1.25);
  sun.position.set(-14, 12, 14);
  scene.add(sun);

  const signGlow = new THREE.PointLight(0xff8c5a, 7.5, 16, 1.5);
  signGlow.position.set(1.6, 3.5, 2.5);
  scene.add(signGlow);

  // Wet asphalt + raised curb
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 80),
    new THREE.MeshStandardMaterial({ map: makeAsphaltTexture(), roughness: 0.26, metalness: 0.25 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -0.22, 14);
  road.receiveShadow = true;
  scene.add(road);

  const curb = new THREE.Mesh(
    new THREE.BoxGeometry(90, 0.26, 2.4),
    new THREE.MeshStandardMaterial({ color: 0x5c5666, roughness: 0.85 })
  );
  curb.position.set(0, -0.08, 2.2);
  curb.receiveShadow = true;
  scene.add(curb);

  const interactables = [];
  let doorPivot = null;
  let doorTarget = 0.68;
  let doorCurrent = 0.68;
  let overviewMode = false;

  const facadeSpecs = [
    { idx: 0, x: 0, z: -1.4, w: 9.2, h: 3.35, title: "spill.", sub: "TOKYO · CORNER CAFE", bg: ["#3b2b34", "#241b24"], fg: "#ffb074", glow: "#ff7b47", accent: "#ffb870" },
    { idx: 1, x: 14.5, z: -1.8, w: 8.6, h: 3.6, title: "studio.", sub: "AI · WEB · SHADERS", bg: ["#2d2536", "#1a1724"], fg: "#ff7a66", glow: "#ff4b3a", accent: "#ff6b5a" },
    { idx: 2, x: -14.5, z: -1.8, w: 8.6, h: 3.5, title: "flat 04.", sub: "NOTES · JAPAN LIFE", bg: ["#3d3442", "#26202e"], fg: "#ffe1a8", glow: "#f2a65a", accent: "#ffd396" },
    { idx: 3, x: 0, z: -22, w: 10.4, h: 3.7, title: "archive.", sub: "LOOKBOOKS · FILM", bg: ["#283042", "#171c29"], fg: "#f4ecdf", glow: "#9ec5ff", accent: "#d4ff00" },
    { idx: 4, x: 16, z: -22, w: 9.6, h: 3.7, title: "reels.", sub: "DIARIES · CLIPS", bg: ["#2e2330", "#1a141f"], fg: "#d4ff00", glow: "#a3d900", accent: "#ff9b70" },
    { idx: 5, x: -16, z: -22, w: 9.6, h: 3.7, title: "index.", sub: "ABOUT · CONTACT", bg: ["#3b2d2c", "#221a1d"], fg: "#ffd0a6", glow: "#ff8c66", accent: "#ffc285" }
  ];

  const winTex = makeWindowTexture();

  for (const spec of facadeSpecs) {
    const zData = ZONES[spec.idx];
    const g = new THREE.Group();
    g.position.set(spec.x, 0.04, spec.z);

    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(spec.w, spec.h, 3.2),
      new THREE.MeshStandardMaterial({ color: 0x5c4b4b, roughness: 0.88 })
    );
    wall.position.y = spec.h / 2;
    wall.castShadow = true;
    wall.receiveShadow = true;
    g.add(wall);

    // Curved roof-tile course
    addTileCourse(g, spec.w + 0.5, 1.35, spec.h + 0.12, 1.55, 0.28);

    // Upper illuminated signboard (hero reference focal point)
    const signTex = makeSignTexture(spec.title, spec.sub, spec.bg, spec.fg, spec.glow);
    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.w * 0.68, 1.25),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    sign.position.set(spec.w * 0.11, spec.h + 0.82, 1.64);
    sign.userData = { zone: zData, label: spec.title };
    g.add(sign);
    interactables.push(sign);

    // Side light-box & recessed windows
    const sideBox = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 0.88),
      new THREE.MeshBasicMaterial({ map: makeSignTexture("DAILY", "OPEN LATE", ["#f5e3c8", "#c88d55"], "#2c1812", "#ffbe73") })
    );
    sideBox.position.set(-spec.w * 0.31, 2.52, 1.65);
    g.add(sideBox);

    const win = new THREE.Mesh(
      new THREE.PlaneGeometry(spec.w * 0.42, 1.75),
      new THREE.MeshBasicMaterial({ map: winTex })
    );
    win.position.set(0.35, 1.15, 1.64);
    win.userData = { zone: zData, label: zData.objects[0]?.label ?? zData.name };
    g.add(win);
    interactables.push(win);

    // Street-level A-frame chalkboard & utility box
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(0.72, 0.92, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x22242d, roughness: 0.7 })
    );
    board.position.set(1.85, 0.48, 2.45);
    board.rotation.set(-0.14, -0.28, 0);
    g.add(board);

    if (spec.idx === 0) {
      doorPivot = new THREE.Group();
      doorPivot.position.set(-2.35, 0, 1.64);
      const leaf = new THREE.Mesh(
        new THREE.BoxGeometry(1.12, 2.15, 0.1),
        new THREE.MeshStandardMaterial({ color: 0x4f2c1d, roughness: 0.65 })
      );
      leaf.position.set(0.56, 1.08, 0);
      doorPivot.add(leaf);
      g.add(doorPivot);
    }

    scene.add(g);
  }

  // Curb weeds / grass tufts along the sidewalk seam
  const grassGeo = new THREE.ConeGeometry(0.08, 0.38, 5);
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x5c6b48, roughness: 0.9 });
  const grassInst = new THREE.InstancedMesh(grassGeo, grassMat, 140);
  const gd = new THREE.Object3D();
  for (let i = 0; i < 140; i++) {
    gd.position.set((Math.random() - 0.5) * 56, 0.05, 1.45 + (Math.random() - 0.5) * 1.6);
    gd.rotation.z = (Math.random() - 0.5) * 0.45;
    gd.scale.setScalar(0.6 + Math.random() * 1.1);
    gd.updateMatrix();
    grassInst.setMatrixAt(i, gd.matrix);
  }
  scene.add(grassInst);

  // Utility pole on the right edge like the reference
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.18, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0x585c6e, roughness: 0.7 })
  );
  pole.position.set(6.2, 5.8, 2.3);
  scene.add(pole);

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

  function setZone(index, { overview = false } = {}) {
    overviewMode = overview;
    const z = ZONES[index] ?? ZONES[0];
    if (overview) {
      desiredPos.set(z.target[0], 12.5, z.target[2] + 24);
      desiredTarget.set(z.target[0], 1.2, z.target[2]);
    } else {
      desiredPos.set(...z.camPos);
      desiredTarget.set(...z.target);
    }
    if (index === 0) doorTarget = doorTarget > 0.35 ? 0.0 : 0.78;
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
    composer.setSize(innerWidth, innerHeight);
    bloom.setSize(innerWidth, innerHeight);
  }

  function update(time) {
    if (doorPivot) {
      doorCurrent += (doorTarget - doorCurrent) * 0.08;
      doorPivot.rotation.y = -doorCurrent * 1.1;
    }

    const goal = desiredPos.clone();
    if (!overviewMode) {
      goal.x += pointerX * 0.75;
      goal.y += -pointerY * 0.25;
    }

    camera.position.lerp(goal, 0.055);
    currentTarget.lerp(desiredTarget, 0.055);
    camera.lookAt(currentTarget);

    signGlow.intensity = 7.2 + Math.sin(time * 0.003) * 0.65;
    composer.render();
  }

  return { setZone, pick, resize, update };
}
