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
    const stripes = 12;
    for (let i = 0; i < stripes; i++) {
      g.fillStyle = i % 2 === 0 ? "#a75f42" : "#efe7d8";
      g.fillRect((w / stripes) * i, 0, w / stripes + 1, h);
    }
    const shade = g.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, "rgba(25,20,28,0.22)");
    shade.addColorStop(1, "rgba(25,20,28,0.42)");
    g.fillStyle = shade;
    g.fillRect(0, 0, w, h);
  }, 512, 128);
}

function makeSignTex(title, sub, bg = "#232126", fg = "#f4ecdf", accent = "#d4ff00") {
  return makeTex((g, w, h) => {
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = accent;
    g.lineWidth = 6;
    g.strokeRect(12, 12, w - 24, h - 24);
    g.fillStyle = fg;
    g.font = "italic 600 84px 'Instrument Serif', Georgia, serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(title, w / 2, h * 0.44);
    if (sub) {
      g.fillStyle = accent;
      g.font = "600 22px 'DM Mono', monospace";
      g.fillText(sub, w / 2, h * 0.79);
    }
  }, 512, 160);
}

function makeWindowTex() {
  return makeTex((g, w, h) => {
    const grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "#ffdca8");
    grad.addColorStop(0.6, "#c77e48");
    grad.addColorStop(1, "#46291b");
    g.fillStyle = grad;
    g.fillRect(0, 0, w, h);

    // Retro studio/cafe silhouettes
    g.fillStyle = "rgba(33, 21, 18, 0.55)";
    g.fillRect(0, h * 0.74, w, h * 0.26);
    g.fillRect(w * 0.16, h * 0.44, 18, h * 0.3);
    g.fillRect(w * 0.68, h * 0.44, 18, h * 0.3);
    g.beginPath();
    g.arc(w * 0.16 + 9, h * 0.4, 24, 0, Math.PI * 2);
    g.arc(w * 0.68 + 9, h * 0.4, 24, 0, Math.PI * 2);
    g.fill();
  }, 512, 256);
}

function mat(color, roughness = 0.78, metalness = 0.05) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness });
}

function createCat(name, bodyHex, highlightHex, eyeHex, fluffy = false, interactiveKey = "journal") {
  const root = new THREE.Group();
  root.name = name;
  root.userData.interactive = interactiveKey;

  const bodyMat = mat(bodyHex, fluffy ? 0.92 : 0.65);
  const hiMat = mat(highlightHex, 0.8);

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.32;
  root.add(bodyGroup);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.34, 6, 12), bodyMat);
  torso.rotation.z = Math.PI / 2;
  torso.castShadow = true;
  bodyGroup.add(torso);

  if (fluffy) {
    const ruff = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), hiMat);
    ruff.position.set(0.18, 0.02, 0);
    ruff.scale.set(0.85, 0.95, 1.05);
    bodyGroup.add(ruff);
  }

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 12, 10), bodyMat);
  head.position.set(0.28, 0.14, 0);
  head.castShadow = true;
  bodyGroup.add(head);

  const earGeo = new THREE.ConeGeometry(0.055, 0.12, 4);
  const earL = new THREE.Mesh(earGeo, bodyMat);
  earL.position.set(0.25, 0.28, 0.07);
  earL.rotation.z = -0.18;
  bodyGroup.add(earL);

  const earR = new THREE.Mesh(earGeo, bodyMat);
  earR.position.set(0.25, 0.28, -0.07);
  earR.rotation.z = -0.18;
  bodyGroup.add(earR);

  const eyeGeo = new THREE.SphereGeometry(0.022, 8, 8);
  const eyeMat = new THREE.MeshBasicMaterial({ color: eyeHex });
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(0.39, 0.17, 0.055);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat);
  eyeR.position.set(0.39, 0.17, -0.055);
  bodyGroup.add(eyeL, eyeR);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(-0.24, 0.05, 0);
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(fluffy ? 0.065 : 0.035, 0.28, 4, 8), bodyMat);
  tail.position.set(-0.11, 0.14, 0);
  tail.rotation.z = 0.65;
  tailPivot.add(tail);
  bodyGroup.add(tailPivot);

  const legs = [];
  const legOffsets = [
    [0.16, 0.08],
    [0.16, -0.08],
    [-0.16, 0.08],
    [-0.16, -0.08]
  ];
  for (const [lx, lz] of legOffsets) {
    const pivot = new THREE.Group();
    pivot.position.set(lx, 0.24, lz);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.18, 4, 6), bodyMat);
    leg.position.y = -0.1;
    leg.castShadow = true;
    pivot.add(leg);
    root.add(pivot);
    legs.push(pivot);
  }

  return { root, bodyGroup, tailPivot, legs, eyeL, eyeR };
}

export function createWorld(scene) {
  const world = new THREE.Group();
  scene.add(world);

  // Sidewalk & curb strip (single street view)
  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(16, 0.24, 4.4), mat("#b8ada0", 0.88));
  sidewalk.position.set(0, -0.12, 1.3);
  sidewalk.receiveShadow = true;
  world.add(sidewalk);

  const curb = new THREE.Mesh(new THREE.BoxGeometry(16, 0.16, 0.35), mat("#6f6a64", 0.9));
  curb.position.set(0, -0.16, 3.35);
  world.add(curb);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(36, 18), mat("#3d3a42", 0.38, 0.2));
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, -0.25, 11.5);
  road.receiveShadow = true;
  world.add(road);

  // Retro street-fashion podcast cafe facade
  const cafe = new THREE.Group();
  cafe.userData.interactive = "around";
  world.add(cafe);

  const wall = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.6, 2.2), mat("#8b5a4b", 0.86));
  wall.position.set(0, 1.8, -0.6);
  wall.castShadow = true;
  wall.receiveShadow = true;
  cafe.add(wall);

  const brickBase = new THREE.Mesh(new THREE.BoxGeometry(6.88, 0.72, 2.28), mat("#4d2f28", 0.9));
  brickBase.position.set(0, 0.36, -0.6);
  cafe.add(brickBase);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(7.3, 0.26, 2.8), mat("#2b2d38", 0.7));
  roof.position.set(0, 3.68, -0.45);
  roof.rotation.x = 0.08;
  cafe.add(roof);

  // Striped awning
  const awning = new THREE.Mesh(
    new THREE.BoxGeometry(6.9, 0.12, 1.35),
    new THREE.MeshStandardMaterial({ map: makeAwningTex(), roughness: 0.78 })
  );
  awning.position.set(0, 2.55, 1.05);
  awning.rotation.x = 0.34;
  awning.castShadow = true;
  cafe.add(awning);

  // Glowing cafe/podcast window
  const win = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 1.55),
    new THREE.MeshBasicMaterial({ map: makeWindowTex() })
  );
  win.position.set(-1.1, 1.48, 0.52);
  cafe.add(win);

  // Hinged swinging door (opens/closes gently)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(1.38, 0, 0.52);
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.15, 0.1), mat("#4b2e22", 0.65));
  doorLeaf.position.set(0.58, 1.08, 0);
  doorLeaf.castShadow = true;
  doorPivot.add(doorLeaf);
  cafe.add(doorPivot);

  // Signage (studio + cafe)
  const mainSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 0.85),
    new THREE.MeshBasicMaterial({ map: makeSignTex("spill. FM", "COFFEE & STUDIO · TOKYO", "#211c21", "#f4ecdf", "#d4ff00") })
  );
  mainSign.position.set(0, 3.16, 0.53);
  mainSign.userData.interactive = "frequency";
  cafe.add(mainSign);

  const sideSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 0.52),
    new THREE.MeshBasicMaterial({ map: makeSignTex("FIT ARCHIVE", "LOOKBOOK", "#a75f42", "#f4ecdf", "#f4ecdf") })
  );
  sideSign.position.set(-2.55, 2.2, 0.54);
  sideSign.userData.interactive = "studio";
  cafe.add(sideSign);

  // A-frame sidewalk board
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.92, 0.12), mat("#24252b", 0.75));
  board.position.set(2.85, 0.46, 1.85);
  board.rotation.y = -0.35;
  board.userData.interactive = "about";
  world.add(board);

  // Streetlamp post
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 4.4, 8), mat("#23242b", 0.6));
  pole.position.set(-3.9, 2.2, 2.45);
  world.add(pole);

  const lampBulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 10, 10),
    new THREE.MeshStandardMaterial({ color: "#e9ff7a", emissive: "#d4ff00", emissiveIntensity: 1.6 })
  );
  lampBulb.position.set(-3.55, 4.35, 2.45);
  world.add(lampBulb);

  const lampLight = new THREE.PointLight("#e7ff7a", 3.6, 10, 1.6);
  lampLight.position.copy(lampBulb.position);
  world.add(lampLight);

  // Two 3D cats pacing the sidewalk & sleeping when idle
  const blackCat = createCat("cat-black", "#181920", "#2f3342", "#d4ff00", false, "journal");
  const grayCat  = createCat("cat-gray",  "#8f95a1", "#d7dce5", "#26211c", true,  "around");
  world.add(blackCat.root, grayCat.root);

  const catState = [
    { cat: blackCat, x: -1.6, z: 2.35, dir: 1,  speed: 0.75, phase: 0 },
    { cat: grayCat,  x: 1.9,  z: 2.75, dir: -1, speed: 0.55, phase: 1.7 }
  ];

  let lastInputTime = performance.now();
  const wake = () => { lastInputTime = performance.now(); };
  ["pointermove", "pointerdown", "keydown", "wheel"].forEach((ev) =>
    window.addEventListener(ev, wake, { passive: true })
  );

  world.userData.update = (elapsed, dt) => {
    // Gentle swinging café door
    doorPivot.rotation.y = -0.62 + Math.sin(elapsed * 0.65) * 0.14;

    const sleeping = performance.now() - lastInputTime > 8000;

    for (const s of catState) {
      if (!sleeping) {
        s.x += s.dir * s.speed * dt;
        if (s.x > 3.2) { s.x = 3.2; s.dir = -1; }
        if (s.x < -3.2) { s.x = -3.2; s.dir = 1; }

        const stride = Math.sin(elapsed * 7.5 + s.phase) * 0.42;
        s.cat.legs[0].rotation.z = stride;
        s.cat.legs[3].rotation.z = stride;
        s.cat.legs[1].rotation.z = -stride;
        s.cat.legs[2].rotation.z = -stride;
        s.cat.bodyGroup.position.y = 0.32 + Math.abs(Math.cos(elapsed * 7.5 + s.phase)) * 0.025;
        s.cat.bodyGroup.scale.set(1, 1, 1);
        s.cat.tailPivot.rotation.z = Math.sin(elapsed * 3.2 + s.phase) * 0.25;
      } else {
        // Curled idle sleep breathing
        const breathe = 1 + Math.sin(elapsed * 2.2 + s.phase) * 0.05;
        s.cat.bodyGroup.position.y = 0.21;
        s.cat.bodyGroup.scale.set(1.06, 0.72 * breathe, 1.12);
        s.cat.legs.forEach((l) => (l.rotation.z = 0));
        s.cat.tailPivot.rotation.z = 0.1;
      }

      s.cat.root.position.set(s.x, 0, s.z);
      s.cat.root.rotation.y = s.dir > 0 ? 0 : Math.PI;
    }

    lampLight.intensity = 3.4 + Math.sin(elapsed * 3.1) * 0.35;
  };

  return world;
}
