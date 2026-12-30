import * as THREE from "three";

function makeCanvasTexture(draw, w = 1024, h = 512) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNeonSignTex(title, sub) {
  return makeCanvasTexture((g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#47374d");
    bg.addColorStop(1, "#261e2e");
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);

    g.strokeStyle = "rgba(255, 214, 185, 0.35)";
    g.lineWidth = 8;
    g.strokeRect(16, 16, w - 32, h - 32);

    g.save();
    g.shadowColor = "#ff8552";
    g.shadowBlur = 34;
    g.fillStyle = "#ffc28a";
    g.font = "italic 600 156px 'Instrument Serif', Georgia, serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(title, w * 0.5, h * 0.46);
    g.restore();

    g.fillStyle = "rgba(246, 236, 224, 0.82)";
    g.font = "600 32px 'DM Mono', monospace";
    g.textAlign = "center";
    g.fillText(sub, w * 0.5, h * 0.82);
  }, 1024, 320);
}

function makeLightboxTex(title, sub) {
  return makeCanvasTexture((g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#fff2dc");
    grad.addColorStop(1, "#e8c59b");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);

    g.strokeStyle = "#3a2926";
    g.lineWidth = 10;
    g.strokeRect(10, 10, w - 20, h - 20);

    g.fillStyle = "#241d22";
    g.font = "italic 600 92px 'Instrument Serif', Georgia, serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(title, w * 0.5, h * 0.46);

    g.fillStyle = "#7a4938";
    g.font = "600 24px 'DM Mono', monospace";
    g.fillText(sub, w * 0.5, h * 0.8);
  }, 640, 240);
}

function makeStorefrontGlassTex() {
  return makeCanvasTexture((g, w, h) => {
    const room = g.createLinearGradient(0, 0, 0, h);
    room.addColorStop(0, "#688585");
    room.addColorStop(0.55, "#d69467");
    room.addColorStop(1, "#3b2421");
    g.fillStyle = room;
    g.fillRect(0, 0, w, h);

    // Interior counter & warm lamp pool
    g.fillStyle = "rgba(32, 20, 24, 0.58)";
    g.fillRect(0, h * 0.74, w, h * 0.26);

    const glow = g.createRadialGradient(w * 0.52, h * 0.42, 16, w * 0.52, h * 0.42, w * 0.45);
    glow.addColorStop(0, "rgba(255, 224, 178, 0.55)");
    glow.addColorStop(1, "rgba(255, 140, 92, 0)");
    g.fillStyle = glow;
    g.fillRect(0, 0, w, h);

    // Taped posters & zine sheets
    const posters = [
      [68, 95, 92, 128, "#f0e3cf", "#c95d46"],
      [196, 130, 74, 96, "#3a4d5c", "#ffd29d"],
      [530, 82, 106, 144, "#e8d5bc", "#26232b"],
      [668, 125, 86, 112, "#d97b54", "#f7efe3"],
      [810, 104, 112, 132, "#738b82", "#fff0d6"]
    ];
    posters.forEach(([x, y, pw, ph, col, stripe], i) => {
      g.save();
      g.translate(x + pw / 2, y + ph / 2);
      g.rotate((i - 2) * 0.025);
      g.fillStyle = col;
      g.fillRect(-pw / 2, -ph / 2, pw, ph);
      g.fillStyle = stripe;
      g.fillRect(-pw / 2 + 10, -ph / 2 + 12, pw - 20, ph * 0.28);
      g.restore();
    });

    // Mullions & diagonal glass sheen
    g.fillStyle = "#2b2124";
    [0.24, 0.5, 0.76].forEach((p) => g.fillRect(w * p - 6, 0, 12, h));

    g.fillStyle = "rgba(255, 244, 228, 0.14)";
    g.beginPath();
    g.moveTo(120, 0);
    g.lineTo(290, 0);
    g.lineTo(110, h);
    g.lineTo(-60, h);
    g.closePath();
    g.fill();
  }, 1024, 512);
}

function makeAsphaltTex() {
  return makeCanvasTexture((g, w, h) => {
    const base = g.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, "#4f4354");
    base.addColorStop(0.55, "#6b545c");
    base.addColorStop(1, "#352c3b");
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);

    const pools = [
      [250, 190, 260, 72, "rgba(255, 165, 112, 0.34)"],
      [620, 165, 310, 82, "rgba(255, 198, 152, 0.28)"],
      [880, 290, 210, 65, "rgba(130, 146, 184, 0.24)"]
    ];
    pools.forEach(([x, y, rx, ry, color]) => {
      const grad = g.createRadialGradient(x, y, 8, x, y, rx);
      grad.addColorStop(0, color);
      grad.addColorStop(1, "rgba(0,0,0,0)");
      g.save();
      g.translate(x, y);
      g.scale(1, ry / rx);
      g.fillStyle = grad;
      g.beginPath();
      g.arc(0, 0, rx, 0, Math.PI * 2);
      g.fill();
      g.restore();
    });
  }, 1024, 512);
}

function makeCatSprite(bodyColor, bellyColor, eyeColor) {
  return makeCanvasTexture((g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = "rgba(0,0,0,0.35)";
    g.beginPath();
    g.ellipse(w * 0.52, h * 0.9, w * 0.34, h * 0.065, 0, 0, Math.PI * 2);
    g.fill();

    // Tail
    g.strokeStyle = bodyColor;
    g.lineWidth = 18;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(w * 0.24, h * 0.64);
    g.quadraticCurveTo(w * 0.07, h * 0.55, w * 0.14, h * 0.31);
    g.stroke();

    // Body
    g.fillStyle = bodyColor;
    g.beginPath();
    g.ellipse(w * 0.5, h * 0.65, w * 0.28, h * 0.16, 0, 0, Math.PI * 2);
    g.fill();

    // Chest/belly accent
    g.fillStyle = bellyColor;
    g.beginPath();
    g.ellipse(w * 0.68, h * 0.68, w * 0.11, h * 0.11, 0, 0, Math.PI * 2);
    g.fill();

    // Legs
    [0.34, 0.43, 0.62, 0.71].forEach((lx) => {
      g.fillStyle = bodyColor;
      g.fillRect(w * lx - 10, h * 0.72, 20, h * 0.16);
    });

    // Head + ears
    g.beginPath();
    g.arc(w * 0.74, h * 0.46, w * 0.13, 0, Math.PI * 2);
    g.fill();

    [
      [w * 0.66, h * 0.38, w * 0.63, h * 0.21, w * 0.73, h * 0.34],
      [w * 0.77, h * 0.34, w * 0.85, h * 0.22, w * 0.84, h * 0.4]
    ].forEach(([x1, y1, x2, y2, x3, y3]) => {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.lineTo(x3, y3);
      g.closePath();
      g.fill();
    });

    // Eyes
    g.fillStyle = eyeColor;
    g.beginPath();
    g.arc(w * 0.78, h * 0.45, 7, 0, Math.PI * 2);
    g.arc(w * 0.84, h * 0.46, 7, 0, Math.PI * 2);
    g.fill();
  }, 256, 256);
}

function mat(color, roughness = 0.82, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

export function createWorld(scene) {
  const world = new THREE.Group();
  scene.add(world);

  // Damp dusk street
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(34, 16),
    new THREE.MeshStandardMaterial({ map: makeAsphaltTex(), roughness: 0.32, metalness: 0.25 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -0.25, 4.8);
  road.receiveShadow = true;
  world.add(road);

  // Corner step curb
  const curb = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.26, 2.8), mat("#5a576b", 0.88));
  curb.position.set(0, -0.1, 1.45);
  curb.receiveShadow = true;
  world.add(curb);

  // Corner cafe block
  const cafe = new THREE.Group();
  cafe.userData.interactive = "around";
  world.add(cafe);

  const wall = new THREE.Mesh(new THREE.BoxGeometry(8.6, 3.1, 2.8), mat("#574b59", 0.9));
  wall.position.set(0, 1.55, -0.75);
  wall.castShadow = true;
  wall.receiveShadow = true;
  cafe.add(wall);

  // Curved slate-tile eaves
  const eave = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.38, 3.4), mat("#364659", 0.65));
  eave.position.set(0, 3.22, -0.45);
  eave.rotation.x = 0.14;
  cafe.add(eave);

  // Teal-slate awning
  const awning = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.12, 1.35), mat("#3b5f69", 0.78));
  awning.position.set(0.65, 2.38, 1.05);
  awning.rotation.x = 0.28;
  cafe.add(awning);

  // Glowing storefront window with posters
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(5.3, 1.85),
    new THREE.MeshBasicMaterial({ map: makeStorefrontGlassTex() })
  );
  glass.position.set(0.6, 1.25, 0.68);
  cafe.add(glass);

  // Top neon signboard
  const topSign = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 1.45),
    new THREE.MeshBasicMaterial({ map: makeNeonSignTex("spill. FM", "DUSK RADIO & COFFEE") })
  );
  topSign.position.set(0.55, 4.02, 0.68);
  topSign.userData.interactive = "frequency";
  cafe.add(topSign);

  // Left cream lightbox
  const sideBox = new THREE.Mesh(
    new THREE.PlaneGeometry(2.75, 1.08),
    new THREE.MeshBasicMaterial({ map: makeLightboxTex("sidenote", "ARCHIVE & NOTES") })
  );
  sideBox.position.set(-2.62, 2.48, 0.72);
  sideBox.userData.interactive = "studio";
  cafe.add(sideBox);

  // Sidewalk A-frame board + AC box clutter
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.92, 0.16), mat("#242630", 0.78));
  board.position.set(1.85, 0.45, 2.15);
  board.rotation.y = -0.35;
  board.userData.interactive = "about";
  world.add(board);

  const acBox = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.72, 0.48), mat("#8b8d99", 0.75));
  acBox.position.set(0.45, 0.36, 1.92);
  world.add(acBox);

  // Utility pole on the right edge
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 7.8, 10), mat("#636778", 0.72));
  pole.position.set(4.95, 3.7, 1.65);
  world.add(pole);

  // Warm point light under the awning
  const neonLight = new THREE.PointLight("#ff9c6e", 7.5, 14, 1.5);
  neonLight.position.set(0.5, 3.1, 2.6);
  world.add(neonLight);

  // Two stylized 2.5D cats pacing the curb
  const blackCat = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeCatSprite("#191b24", "#3b3f52", "#d4ff00"), transparent: true })
  );
  blackCat.scale.set(1.25, 1.05, 1);

  const grayCat = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: makeCatSprite("#8b919e", "#e5dfd5", "#ffbe7b"), transparent: true })
  );
  grayCat.scale.set(1.18, 0.98, 1);
  grayCat.userData.interactive = "journal";
  blackCat.userData.interactive = "journal";

  world.add(blackCat, grayCat);

  const cats = [
    { sprite: blackCat, x: -1.5, z: 2.62, dir: 1, speed: 0.58, phase: 0 },
    { sprite: grayCat,  x: 2.55, z: 2.82, dir: -1, speed: 0.42, phase: 2.1 }
  ];

  world.userData.update = (elapsed, dt) => {
    neonLight.intensity = 7.2 + Math.sin(elapsed * 2.8) * 0.55;

    cats.forEach((c) => {
      c.x += c.dir * c.speed * dt;
      if (c.x > 3.6) { c.x = 3.6; c.dir = -1; }
      if (c.x < -3.5) { c.x = -3.5; c.dir = 1; }

      const hop = Math.abs(Math.sin(elapsed * 6.5 + c.phase)) * 0.06;
      c.sprite.position.set(c.x, 0.48 + hop, c.z);
      c.sprite.material.rotation = Math.sin(elapsed * 6.5 + c.phase) * 0.04;
      c.sprite.scale.x = (c.sprite.material.map.image.width ? 1.2 : 1.2) * (c.dir < 0 ? -1 : 1);
    });
  };

  return world;
}
