import * as THREE from "three";
import { ZONES } from "./zones.js";

function makeSkyTexture() {
  const c = document.createElement("canvas");
  c.width = 16;
  c.height = 512;
  const g = c.getContext("2d");
  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, "#1c2238");
  grad.addColorStop(0.42, "#46486b");
  grad.addColorStop(0.74, "#926977");
  grad.addColorStop(1.0, "#d49478");
  g.fillStyle = grad;
  g.fillRect(0, 0, 16, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAwningTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const g = c.getContext("2d");
  for (let i = 0; i < 12; i++) {
    g.fillStyle = i % 2 === 0 ? "#c94a3b" : "#efe5d5";
    g.fillRect((512 / 12) * i, 0, 512 / 12 + 1, 128);
  }
  const shade = g.createLinearGradient(0, 0, 0, 128);
  shade.addColorStop(0, "rgba(22, 16, 28, 0.28)");
  shade.addColorStop(1, "rgba(18, 12, 16, 0.42)");
  g.fillStyle = shade;
  g.fillRect(0, 0, 512, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeSignTexture(title, sub, topCol, botCol, inkCol) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const g = c.getContext("2d");

  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, topCol);
  grad.addColorStop(1, botCol);
  g.fillStyle = grad;
  g.fillRect(0, 0, 1024, 256);

  g.strokeStyle = "rgba(255, 226, 198, 0.34)";
  g.lineWidth = 10;
  g.strokeRect(14, 14, 996, 228);

  g.fillStyle = inkCol;
  g.font = "italic 600 116px 'Instrument Serif', Georgia, serif";
  g.textBaseline = "middle";
  g.fillText(title, 56, 124);

  g.fillStyle = "rgba(244, 236, 223, 0.84)";
  g.font = "700 28px 'JetBrains Mono', monospace";
  g.fillText(sub, 62, 210);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeWindowTexture(glowA, glowB) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const g = c.getContext("2d");

  const grad = g.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, glowA);
  grad.addColorStop(0.65, glowB);
  grad.addColorStop(1, "#3b251c");
  g.fillStyle = grad;
  g.fillRect(0, 0, 512, 512);

  // Subtle counter & shelves
  g.fillStyle = "rgba(26, 17, 22, 0.42)";
  g.fillRect(0, 382, 512, 130);
  g.fillRect(36, 120, 96, 120);
  g.fillRect(356, 138, 110, 108);

  // Glass reflection diagonal
  g.fillStyle = "rgba(255, 238, 214, 0.14)";
  g.beginPath();
  g.moveTo(90, 0);
  g.lineTo(195, 0);
  g.lineTo(75, 512);
  g.lineTo(-30, 512);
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
  g.fillStyle = "#262130";
  g.fillRect(0, 0, 1024, 512);

  const pools = [
    [220, 135, 230, 72, "rgba(255, 162, 98, 0.34)"],
    [520, 115, 260, 65, "rgba(255, 206, 152, 0.28)"],
    [810, 165, 220, 78, "rgba(155, 134, 194, 0.26)"]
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

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x3f3952, 0.016);

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(90, 24, 24),
    new THREE.MeshBasicMaterial({ map: makeSkyTexture(), side: THREE.BackSide, fog: false })
  );
  scene.add(sky);

  const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 200);
  const desiredPos = new THREE.Vector3(...ZONES[0].camPos);
  const desiredTarget = new THREE.Vector3(...ZONES[0].target);
  const currentTarget = desiredTarget.clone();
  camera.position.copy(desiredPos);

  scene.add(new THREE.HemisphereLight(0xc2b7dc, 0x472920, 1.25));
  const warmCafeLight = new THREE.PointLight(0xffb563, 9, 18, 1.5);
  warmCafeLight.position.set(0, 2.3, 2.8);
  scene.add(warmCafeLight);

  const studioLight = new THREE.PointLight(0xff6b57, 5, 14, 1.7);
  studioLight.position.set(14.5, 4.2, 2.4);
  scene.add(studioLight);

  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(140, 70),
    new THREE.MeshStandardMaterial({ map: makeAsphaltTexture(), roughness: 0.28, metalness: 0.2 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -0.24, 12);
  scene.add(road);

  const curb = new THREE.Mesh(
    new THREE.BoxGeometry(92, 0.28, 2.6),
    new THREE.MeshStandardMaterial({ color: 0x565063, roughness: 0.85 })
  );
  curb.position.set(0, -0.08, 1.9);
  scene.add(curb);

  const awningTex = makeAwningTexture();
  const interactables = [];
  let doorPivot = null;
  let doorTarget = 0.72;
  let doorCurrent = 0.72;
  let overviewMode = false;

  const specs = [
    { idx: 0, x: 0, z: -1.4, w: 9.2, h: 3.4, title: "spill.", sub: "TOKYO · CORNER CAFE", top: "#3b2833", bot: "#211824", ink: "#ffb978", winA: "#ffe0a8", winB: "#cf7e42", awning: true },
    { idx: 1, x: 14.5, z: -1.8, w: 8.6, h: 3.6, title: "studio.", sub: "AI · WEB · SHADERS", top: "#332538", bot: "#1b1624", ink: "#ff7e6b", winA: "#ff8573", winB: "#8f2c24", awning: false },
    { idx: 2, x: -14.5, z: -1.8, w: 8.6, h: 3.5, title: "flat 04.", sub: "NOTES · JAPAN LIFE", top: "#423647", bot: "#241e2b", ink: "#ffe0a8", winA: "#ffd89e", winB: "#9e633b", awning: true },
    { idx: 3, x: 0, z: -22, w: 10.2, h: 3.7, title: "archive.", sub: "LOOKBOOKS · FILM", top: "#293145", bot: "#161b29", ink: "#f4ecdf", winA: "#b9cce8", winB: "#424a6b", awning: false },
    { idx: 4, x: 16, z: -22, w: 9.6, h: 3.7, title: "reels.", sub: "DIARIES · CLIPS", top: "#302333", bot: "#18131e", ink: "#d4ff00", winA: "#e3ff80", winB: "#5a496e", awning: false },
    { idx: 5, x: -16, z: -22, w: 9.6, h: 3.7, title: "index.", sub: "ABOUT · CONTACT", top: "#3d2d2c", bot: "#20191d", ink: "#ffd0a6", winA: "#ffc79c", winB: "#6e473d", awning: false }
  ];

  for (const s of specs) {
    const zData = ZONES[s.idx];
    const g = new THREE.Group();
    g.position.set(s.x, 0.05, s.z);

    const wall = new THREE.Mesh(
      new THREE.BoxGeometry(s.w, s.h, 3.2),
      new THREE.MeshStandardMaterial({ color: 0x5c4a4c, roughness: 0.88 })
    );
    wall.position.y = s.h / 2;
    g.add(wall);

    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(s.w + 0.6, 0.34, 4.1),
      new THREE.MeshStandardMaterial({ color: 0x2c3248, roughness: 0.65 })
    );
    roof.position.set(0, s.h + 0.14, 0.25);
    roof.rotation.x = 0.16;
    g.add(roof);

    const sign = new THREE.Mesh(
      new THREE.PlaneGeometry(s.w * 0.68, 1.2),
      new THREE.MeshBasicMaterial({ map: makeSignTexture(s.title, s.sub, s.top, s.bot, s.ink) })
    );
    sign.position.set(s.w * 0.08, s.h + 0.82, 1.65);
    sign.userData = { zone: zData, label: s.title };
    g.add(sign);
    interactables.push(sign);

    const win = new THREE.Mesh(
      new THREE.PlaneGeometry(s.w * 0.45, 1.75),
      new THREE.MeshBasicMaterial({ map: makeWindowTexture(s.winA, s.winB) })
    );
    win.position.set(0.25, 1.22, 1.64);
    win.userData = { zone: zData, label: zData.objects[0]?.label ?? zData.name };
    g.add(win);
    interactables.push(win);

    if (s.awning) {
      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(s.w * 0.72, 0.12, 1.25),
        new THREE.MeshStandardMaterial({ map: awningTex, roughness: 0.76 })
      );
      awning.position.set(-0.35, 2.55, 2.12);
      awning.rotation.x = 0.32;
      g.add(awning);
    }

    if (s.idx === 0) {
      doorPivot = new THREE.Group();
      doorPivot.position.set(-2.35, 0, 1.64);
      const leaf = new THREE.Mesh(
        new THREE.BoxGeometry(1.12, 2.15, 0.1),
        new THREE.MeshStandardMaterial({ color: 0x573120, roughness: 0.65 })
      );
      leaf.position.set(0.56, 1.08, 0);
      doorPivot.add(leaf);
      g.add(doorPivot);
    }

    scene.add(g);
  }

  // Drifting warm dust/steam motes
  const moteCount = 90;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 32;
    motePos[i * 3 + 1] = 0.4 + Math.random() * 5.2;
    motePos[i * 3 + 2] = -2 + Math.random() * 9;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
  const motes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({ color: 0xffe4ad, size: 0.09, transparent: true, opacity: 0.55 })
  );
  scene.add(motes);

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
      desiredPos.set(z.target[0], 11.8, z.target[2] + 22);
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
  }

  function update(time) {
    if (doorPivot) {
      doorCurrent += (doorTarget - doorCurrent) * 0.08;
      doorPivot.rotation.y = -doorCurrent * 1.1;
    }

    const goal = desiredPos.clone();
    if (!overviewMode) {
      goal.x += pointerX * 0.85;
      goal.y += -pointerY * 0.28;
    }

    camera.position.lerp(goal, 0.055);
    currentTarget.lerp(desiredTarget, 0.055);
    camera.lookAt(currentTarget);

    warmCafeLight.intensity = 9 + Math.sin(time * 0.003) * 0.6;
    motes.rotation.y = time * 0.00008;

    renderer.render(scene, camera);
  }

  return { setZone, pick, resize, update };
}
