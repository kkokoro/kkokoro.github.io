import * as THREE from "three";

function makeTex(drawFn, w = 512, h = 256) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  drawFn(c.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAwningTex() {
  return makeTex((g, w, h) => {
    const stripes = 14;
    for (let i = 0; i < stripes; i++) {
      g.fillStyle = i % 2 === 0 ? "#b85d3b" : "#efe5d4";
      g.fillRect((w / stripes) * i, 0, w / stripes + 1, h);
    }
    const shade = g.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, "rgba(25, 18, 26, 0.14)");
    shade.addColorStop(0.55, "rgba(255, 224, 184, 0.08)");
    shade.addColorStop(1, "rgba(20, 14, 18, 0.45)");
    g.fillStyle = shade;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(38, 24, 20, 0.25)";
    g.fillRect(0, h - 14, w, 14);
  }, 512, 128);
}

function makeSignTex(title, sub, bg = "#231f26", fg = "#f6efe3", accent = "#d4ff00") {
  return makeTex((g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, bg);
    grad.addColorStop(1, "#141218");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);

    g.strokeStyle = "rgba(246, 239, 227, 0.25)";
    g.lineWidth = 4;
    g.strokeRect(10, 10, w - 20, h - 20);

    g.strokeStyle = accent;
    g.lineWidth = 2;
    g.strokeRect(18, 18, w - 36, h - 36);

    g.fillStyle = fg;
    g.font = "italic 600 76px 'Instrument Serif', Georgia, serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(title, w / 2, h * 0.43);

    if (sub) {
      g.fillStyle = accent;
      g.font = "500 20px 'DM Mono', monospace";
      g.fillText(sub, w / 2, h * 0.8);
    }
  }, 512, 160);
}

function makeWindowTex() {
  return makeTex((g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#ffe4b5");
    grad.addColorStop(0.55, "#c97b45");
    grad.addColorStop(1, "#3b2117");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);

    // Warm interior shelves, mugs & podcast mics
    g.fillStyle = "rgba(33, 20, 16, 0.62)";
    g.fillRect(0, h * 0.76, w, h * 0.24);
    g.fillRect(24, h * 0.22, w * 0.34, 10);
    g.fillRect(w * 0.62, h * 0.28, w * 0.3, 10);

    const posters = [
      [34, 88, 48, 64, "#e8d8be"],
      [94, 96, 40, 52, "#d97b54"],
      [350, 92, 54, 68, "#7e9688"],
      [414, 104, 44, 56, "#f0c987"]
    ];
    for (const [x, y, pw, ph, col] of posters) {
      g.fillStyle = col;
      g.fillRect(x, y, pw, ph);
      g.fillStyle = "rgba(25,20,24,0.35)";
      g.fillRect(x + 6, y + 8, pw - 12, 8);
    }

    // Pendant lamps
    [130, 375].forEach((px) => {
      g.strokeStyle = "#2b1d17";
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(px, 0);
      g.lineTo(px, 52);
      g.stroke();
      const halo = g.createRadialGradient(px, 64, 2, px, 64, 54);
      halo.addColorStop(0, "rgba(255, 250, 225, 0.95)");
      halo.addColorStop(1, "rgba(255, 185, 95, 0)");
      g.fillStyle = halo;
      g.beginPath();
      g.arc(px, 64, 54, 0, Math.PI * 2);
      g.fill();
    });

    // Glass glare
    g.fillStyle = "rgba(255, 245, 228, 0.14)";
    g.beginPath();
    g.moveTo(60, 0);
    g.lineTo(155, 0);
    g.lineTo(50, h);
    g.lineTo(-45, h);
    g.closePath();
    g.fill();
  }, 512, 256);
}

function makeBoardTex() {
  return makeTex((g, w, h) => {
    g.fillStyle = "#23252c";
    g.fillRect(0, 0, w, h);
    g.strokeStyle = "#7a5338";
    g.lineWidth = 14;
    g.strokeRect(7, 7, w - 14, h - 14);
    g.fillStyle = "#f2eadc";
    g.font = "italic 54px 'Instrument Serif', Georgia, serif";
    g.textAlign = "center";
    g.fillText("today's spill", w / 2, 74);
    g.fillStyle = "#d4ff00";
    g.font = "22px 'DM Mono', monospace";
    g.fillText("ICED LATTE · TAPE 04", w / 2, 134);
    g.fillStyle = "rgba(242,234,220,0.75)";
    g.fillText("2 CATS ON DUTY", w / 2, 182);
    g.fillText("OPEN LATE", w / 2, 222);
  }, 256, 280);
}

function makePavingTex() {
  return makeTex((g, w, h) => {
    g.fillStyle = "#7a7068";
    g.fillRect(0, 0, w, h);
    const cols = 16;
    const rows = 4;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const shade = 112 + ((r * 19 + c * 13) % 24);
        g.fillStyle = `rgb(${shade + 10}, ${shade + 2}, ${shade - 6})`;
        g.fillRect(c * (w / cols) + 2, r * (h / rows) + 2, w / cols - 4, h / rows - 4);
      }
    }
  }, 512, 128);
}

function mat(color, roughness = 0.8, metalness = 0.04) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function addRoofTiles(parent, width, depth, y, z) {
  const count = Math.floor(width / 0.24);
  const ribGeo = new THREE.CylinderGeometry(0.085, 0.1, depth, 7);
  ribGeo.rotateX(Math.PI / 2);
  const ribMat = mat("#363a4c", 0.58, 0.18);
  const inst = new THREE.InstancedMesh(ribGeo, ribMat, count);
  inst.castShadow = true;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < count; i++) {
    const x = -width / 2 + (i + 0.5) * (width / count);
    dummy.position.set(x, y, z);
    dummy.rotation.x = 0.18;
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  parent.add(inst);
}

function createCat(name, bodyHex, ruffHex, eyeHex, fluffy = false, interactiveKey = "journal") {
  const root = new THREE.Group();
  root.name = name;
  root.userData.interactive = interactiveKey;

  const bodyMat = mat(bodyHex, fluffy ? 0.94 : 0.62);
  const ruffMat = mat(ruffHex, 0.88);

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.3;
  root.add(bodyGroup);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.23, fluffy ? 0.25 : 0.2), bodyMat);
  torso.castShadow = true;
  bodyGroup.add(torso);

  if (fluffy) {
    const ruff = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.27, 0.3), ruffMat);
    ruff.position.set(0.18, 0.02, 0);
    bodyGroup.add(ruff);
  }

  const headPivot = new THREE.Group();
  headPivot.position.set(0.29, 0.14, 0);
  bodyGroup.add(headPivot);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.2, 0.22), bodyMat);
  head.castShadow = true;
  headPivot.add(head);

  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.12), ruffMat);
  snout.position.set(0.13, -0.02, 0);
  headPivot.add(snout);

  const earGeo = new THREE.ConeGeometry(0.055, 0.13, 4);
  const earL = new THREE.Mesh(earGeo, bodyMat);
  earL.position.set(0.01, 0.15, 0.065);
  const earR = new THREE.Mesh(earGeo, bodyMat);
  earR.position.set(0.01, 0.15, -0.065);
  headPivot.add(earL, earR);

  const eyeGeo = new THREE.BoxGeometry(0.02, 0.04, 0.045);
  const eyeMat = new THREE.MeshBasicMaterial({ color: eyeHex });
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(0.115, 0.03, 0.065);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(0.115, 0.03, -0.065);
  headPivot.add(eyeL, eyeR);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(-0.28, 0.06, 0);
  const tailSeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.26, fluffy ? 0.11 : 0.065, fluffy ? 0.11 : 0.065), bodyMat);
  tailSeg1.position.set(-0.12, 0.09, 0);
  tailSeg1.rotation.z = 0.65;
  tailPivot.add(tailSeg1);
  bodyGroup.add(tailPivot);

  const legs = [];
  for (const [lx, lz] of [[0.19, 0.07], [0.19, -0.07], [-0.19, 0.07], [-0.19, -0.07]]) {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 0.21, lz);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.21, 0.075), bodyMat);
    leg.position.y = -0.105;
    leg.castShadow = true;
    pivot.add(leg);
    root.add(pivot);
    legs.push(pivot);
  }

  return { root, bodyGroup, headPivot, earL, earR, tailPivot, legs };
}

function createPlant(x, z, scale = 1) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.scale.setScalar(scale);

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.34, 8), mat("#9e583d", 0.85));
  pot.position.y = 0.17;
  pot.castShadow = true;
  g.add(pot);

  const leafMat = mat("#597356", 0.78);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.34, 0.04), leafMat);
    leaf.position.set(Math.cos(a) * 0.12, 0.45 + (i % 2) * 0.08, Math.sin(a) * 0.12);
    leaf.rotation.set(Math.sin(a) * 0.35, a, Math.cos(a) * 0.35);
    g.add(leaf);
  }
  return g;
}

export function createWorld(scene) {
  const world = new THREE.Group();
  scene.add(world);

  // Sidewalk pavers + curb + wet road
  const pavingTex = makePavingTex();
  pavingTex.wrapS = pavingTex.wrapT = THREE.RepeatWrapping;
  pavingTex.repeat.set(3, 1);

  const sidewalk = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.22, 4.4),
    new THREE.MeshStandardMaterial({ map: pavingTex, roughness: 0.86 })
  );
  sidewalk.position.set(0, -0.11, 1.35);
  sidewalk.receiveShadow = true;
  world.add(sidewalk);

  const curb = new THREE.Mesh(new THREE.BoxGeometry(16, 0.18, 0.32), mat("#5a555e", 0.9));
  curb.position.set(0, -0.14, 3.45);
  world.add(curb);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(42, 18), mat("#2c2936", 0.28, 0.3));
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -0.24, 12.2);
  road.receiveShadow = true;
  world.add(road);

  // Cafe facade
  const cafe = new THREE.Group();
  cafe.userData.interactive = "around";
  world.add(cafe);

  const wall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.45, 2.2), mat("#7f5649", 0.88));
  wall.position.set(0, 1.72, -0.65);
  wall.castShadow = true;
  wall.receiveShadow = true;
  cafe.add(wall);

  const wainscot = new THREE.Mesh(new THREE.BoxGeometry(7.28, 0.72, 2.28), mat("#472c27", 0.9));
  wainscot.position.set(0, 0.36, -0.65);
  cafe.add(wainscot);

  // Timber posts & lintel
  for (const px of [-3.54, -1.78, 0.92, 2.48, 3.54]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.48, 0.22), mat("#3d251b", 0.72));
    post.position.set(px, 1.74, 0.48);
    post.castShadow = true;
    cafe.add(post);
  }

  // Roof slab + ribbed tile overhang
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.24, 2.7), mat("#262938", 0.72));
  roofSlab.position.set(0, 3.54, -0.25);
  cafe.add(roofSlab);
  addRoofTiles(cafe, 7.6, 1.35, 3.68, 0.72);

  // Awning with animated edge trim
  const awningGroup = new THREE.Group();
  awningGroup.position.set(0, 2.52, 0.72);
  awningGroup.rotation.x = 0.34;
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(7.0, 0.09, 1.28),
    new THREE.MeshStandardMaterial({ map: makeAwningTex(), roughness: 0.78 })
  );
  awning.position.set(0, 0, 0.56);
  awning.castShadow = true;
  awningGroup.add(awning);

  const valance = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.24, 0.05), mat("#b85d3b", 0.85));
  valance.position.set(0, -0.14, 1.18);
  awningGroup.add(valance);
  cafe.add(awningGroup);

  // Recessed glowing window
  const win = new THREE.Mesh(
    new THREE.PlaneGeometry(2.55, 1.56),
    new THREE.MeshBasicMaterial({ map: makeWindowTex() })
  );
  win.position.set(-0.43, 1.52, 0.49);
  cafe.add(win);

  // Hinged swinging door
  const doorPivot = new THREE.Group();
  doorPivot.position.set(1.02, 0, 0.49);
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.38, 2.26, 0.09), mat("#5a3423", 0.62));
  doorLeaf.position.set(0.69, 1.13, 0);
  doorLeaf.castShadow = true;
  const doorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.95, 1.25),
    new THREE.MeshBasicMaterial({ color: "#ffd89c" })
  );
  doorGlass.position.set(0.69, 1.34, 0.052);
  doorPivot.add(doorLeaf, doorGlass);
  cafe.add(doorPivot);

  // Signs
  const mainSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.6, 0.92),
    new THREE.MeshBasicMaterial({ map: makeSignTex("spill. FM", "PODCAST & COFFEE · TOKYO", "#241e26", "#f6efe3", "#d4ff00") })
  );
  mainSign.position.set(0.35, 3.12, 0.54);
  mainSign.userData.interactive = "frequency";
  cafe.add(mainSign);

  const sideSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.52, 0.68),
    new THREE.MeshBasicMaterial({ map: makeSignTex("FIT LAB", "ARCHIVE", "#7d3d28", "#f6efe3", "#ffd59e") })
  );
  sideSign.position.set(-2.66, 2.38, 0.56);
  sideSign.userData.interactive = "studio";
  cafe.add(sideSign);

  // Tilted A-frame board & street props
  const boardPivot = new THREE.Group();
  boardPivot.position.set(2.95, 0, 1.92);
  boardPivot.rotation.y = -0.42;
  const boardFront = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.96, 0.06),
    new THREE.MeshStandardMaterial({ map: makeBoardTex(), roughness: 0.78 })
  );
  boardFront.position.set(0, 0.49, 0.14);
  boardFront.rotation.x = -0.22;
  boardFront.castShadow = true;
  boardFront.userData.interactive = "about";
  const boardBack = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.96, 0.06), mat("#2b2421", 0.85));
  boardBack.position.set(0, 0.49, -0.14);
  boardBack.rotation.x = 0.22;
  boardPivot.add(boardFront, boardBack);
  world.add(boardPivot);

  world.add(createPlant(-3.2, 1.35, 1.05));
  world.add(createPlant(-2.55, 1.45, 0.78));
  world.add(createPlant(3.65, 1.4, 0.92));

  // Streetlamp + swaying overhead wire
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, 4.6, 8), mat("#22242c", 0.6));
  pole.position.set(-4.35, 2.3, 2.55);
  world.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.08), mat("#22242c", 0.6));
  arm.position.set(-3.98, 4.48, 2.55);
  world.add(arm);

  const lampBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 10, 10),
    new THREE.MeshStandardMaterial({ color: "#e9ff7a", emissive: "#d4ff00", emissiveIntensity: 1.8 })
  );
  lampBulb.position.set(-3.58, 4.35, 2.55);
  world.add(lampBulb);

  const lampLight = new THREE.PointLight("#e7ff7a", 4.2, 11, 1.5);
  lampLight.position.copy(lampBulb.position);
  world.add(lampLight);

  const wireCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-12, 4.8, 2.3),
    new THREE.Vector3(-4.3, 4.25, 2.5),
    new THREE.Vector3(3.8, 4.15, 2.4),
    new THREE.Vector3(12, 4.7, 2.2)
  ]);
  const wire = new THREE.Mesh(new THREE.TubeGeometry(wireCurve, 24, 0.018, 5, false), mat("#161820", 0.9));
  world.add(wire);

  // Drifting warm motes
  const moteCount = 64;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = (Math.random() - 0.5) * 11;
    motePos[i * 3 + 1] = 0.4 + Math.random() * 4.2;
    motePos[i * 3 + 2] = -0.2 + Math.random() * 4.2;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
  const motes = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({ color: "#ffe3a8", size: 0.075, transparent: true, opacity: 0.55 })
  );
  world.add(motes);

  // Two animated cats
  const blackCat = createCat("cat-black", "#181922", "#3a3e4f", "#d4ff00", false, "journal");
  const grayCat = createCat("cat-gray", "#7c828f", "#dce1eb", "#241d18", true, "around");
  world.add(blackCat.root, grayCat.root);

  const catState = [
    { cat: blackCat, x: -1.4, z: 2.35, dir: 1, speed: 0.72, phase: 0 },
    { cat: grayCat, x: 1.9, z: 2.75, dir: -1, speed: 0.52, phase: 1.8 }
  ];

  let lastInputTime = performance.now();
  const wake = () => { lastInputTime = performance.now(); };
  ["pointermove", "pointerdown", "keydown", "wheel"].forEach((ev) =>
    window.addEventListener(ev, wake, { passive: true })
  );

  world.userData.update = (elapsed, dt) => {
    doorPivot.rotation.y = -0.64 + Math.sin(elapsed * 0.7) * 0.14;
    valance.rotation.x = Math.sin(elapsed * 2.1) * 0.06;
    wire.position.y = Math.sin(elapsed * 1.4) * 0.035;
    motes.position.y = Math.sin(elapsed * 0.5) * 0.12;
    lampLight.intensity = 4.0 + Math.sin(elapsed * 3.4) * 0.35;

    const sleeping = performance.now() - lastInputTime > 8000;
    for (const s of catState) {
      if (!sleeping) {
        s.x += s.dir * s.speed * dt;
        if (s.x > 3.1) { s.x = 3.1; s.dir = -1; }
        if (s.x < -3.1) { s.x = -3.1; s.dir = 1; }

        const stride = Math.sin(elapsed * 7.8 + s.phase) * 0.45;
        s.cat.legs[0].rotation.z = stride;
        s.cat.legs[3].rotation.z = stride;
        s.cat.legs[1].rotation.z = -stride;
        s.cat.legs[2].rotation.z = -stride;
        s.cat.bodyGroup.position.y = 0.3 + Math.abs(Math.cos(elapsed * 7.8 + s.phase)) * 0.025;
        s.cat.bodyGroup.scale.set(1, 1, 1);
        s.cat.headPivot.rotation.y = Math.sin(elapsed * 2.3 + s.phase) * 0.14;
        s.cat.earL.rotation.x = Math.sin(elapsed * 5.2 + s.phase) > 0.94 ? 0.25 : 0;
        s.cat.tailPivot.rotation.z = Math.sin(elapsed * 3.4 + s.phase) * 0.28;
      } else {
        const breathe = 1 + Math.sin(elapsed * 2.2 + s.phase) * 0.06;
        s.cat.bodyGroup.position.y = 0.2;
        s.cat.bodyGroup.scale.set(1.06, 0.68 * breathe, 1.15);
        s.cat.headPivot.rotation.y = 0.32;
        s.cat.legs.forEach((l) => (l.rotation.z = 0));
        s.cat.tailPivot.rotation.z = 0.12;
      }

      s.cat.root.position.set(s.x, 0, s.z);
      s.cat.root.rotation.y = s.dir > 0 ? 0 : Math.PI;
    }
  };

  return world;
}
