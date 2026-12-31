/* NODIFS – 3D opening hardcover book for the Academics page hero.
   Uses the locally vendored Three.js copy (no external dependencies).
   Usage: <div data-book3d></div> + <script type="module" src="js/book3d.js">.
   Without WebGL the box stays empty; with "reduce motion" a crisp open-book frame is shown. */

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch (_) {
    return false;
  }
}

/* ---------- Procedural Canvas Textures ---------- */
function makeCoverTexture(THREE, isFront) {
  const w = 512, h = 720;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");

  // Deep navy leather-like gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, "#153277");
  grad.addColorStop(0.55, "#0d2154");
  grad.addColorStop(1, "#081433");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle woven linen grain
  ctx.fillStyle = "rgba(255,255,255,0.018)";
  for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 2);
  ctx.fillStyle = "rgba(0,0,0,0.08)";
  for (let x = 0; x < w; x += 8) ctx.fillRect(x, 0, 2, h);

  // Double gold-foil border
  ctx.strokeStyle = "#d9b46c";
  ctx.lineWidth = 5;
  ctx.strokeRect(28, 28, w - 56, h - 56);
  ctx.strokeStyle = "rgba(217,180,108,0.55)";
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, w - 84, h - 84);

  // Corner flourishes
  [[28, 28], [w - 28, 28], [28, h - 28], [w - 28, h - 28]].forEach(([cx, cy]) => {
    ctx.fillStyle = "#d9b46c";
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, Math.PI * 2);
    ctx.fill();
  });

  if (isFront) {
    // Minimal emblem (crest shield + globe)
    const gx = w / 2, gy = 278;
    ctx.strokeStyle = "#d9b46c";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(gx, gy, 74, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(127,178,255,0.85)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(gx, gy, 54, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(gx, gy, 24, 54, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx - 54, gy);
    ctx.lineTo(gx + 54, gy);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx - 47, gy - 26);
    ctx.lineTo(gx + 47, gy - 26);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(gx - 47, gy + 26);
    ctx.lineTo(gx + 47, gy + 26);
    ctx.stroke();

    // Title
    ctx.fillStyle = "#f2dfb2";
    ctx.textAlign = "center";
    ctx.font = "700 62px Georgia, serif";
    ctx.fillText("NODIFS", gx, 438);

    // Subtle tricolor accent rule
    ctx.fillStyle = "#7fb2ff";
    ctx.fillRect(gx - 90, 466, 90, 4);
    ctx.fillStyle = "#ff4a57";
    ctx.fillRect(gx, 466, 90, 4);

    ctx.fillStyle = "rgba(241,238,231,0.9)";
    ctx.font = "600 20px Inter, Arial, sans-serif";
    ctx.fillText("ACADEMICS  ·  EXCELLENCE", gx, 514);

    ctx.fillStyle = "rgba(217,180,108,0.78)";
    ctx.font = "500 15px Inter, Arial, sans-serif";
    ctx.fillText("NOVA DHECH INTERNATIONAL FRENCH SCHOOL", gx, 594);
  } else {
    ctx.fillStyle = "rgba(217,180,108,0.65)";
    ctx.textAlign = "center";
    ctx.font = "600 22px Georgia, serif";
    ctx.fillText("LEARN · CONNECT · GROW", w / 2, h / 2 + 8);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeEdgeTexture(THREE) {
  const c = document.createElement("canvas");
  c.width = 128; c.height = 128;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#eee7d8";
  ctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? "rgba(130,115,90,0.28)" : "rgba(255,255,255,0.45)";
    ctx.fillRect(0, y, 128, 1);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePageTexture(THREE, themeIndex, mirrorX = false) {
  const w = 512, h = 700;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");

  // Warm ivory paper background
  const paper = ctx.createLinearGradient(0, 0, w, 0);
  paper.addColorStop(0, "#e6dfd0");
  paper.addColorStop(0.08, "#f7f3ea");
  paper.addColorStop(0.95, "#f9f6ef");
  paper.addColorStop(1, "#ece5d6");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, w, h);

  // Inner margin frame
  ctx.strokeStyle = "rgba(18,50,125,0.12)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(36, 36, w - 72, h - 72);

  // Top chapter rule
  ctx.fillStyle = "#12327d";
  ctx.fillRect(58, 68, 72, 4);
  ctx.fillStyle = "#ff4a57";
  ctx.fillRect(130, 68, 28, 4);

  const headings = [
    ["SCIENCES · MATHÉMATIQUES", "Inquiry & Discovery"],
    ["FRANÇAIS · ENGLISH · 中文 · ESPAÑOL", "Multilingual Mastery"],
    ["MATERNELLE · PRIMAIRE · COLLÈGE · LYCÉE", "Learning Pathways"]
  ];
  const [eyebrow, title] = headings[themeIndex % headings.length];

  ctx.fillStyle = "#6c748a";
  ctx.textAlign = "left";
  ctx.font = "700 13px Inter, Arial, sans-serif";
  ctx.fillText(eyebrow, 58, 100);

  ctx.fillStyle = "#0e1d42";
  ctx.font = "700 32px Georgia, serif";
  ctx.fillText(title, 58, 144);

  // Clean editorial illustration per spread
  if (themeIndex % 3 === 0) {
    // Orbital / geometry diagram
    const cx = w / 2, cy = 286;
    ctx.strokeStyle = "#1c4bb0";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy, 118, 42, -0.35, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx, cy, 118, 42, 0.35, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#ff4a57";
    ctx.beginPath(); ctx.ellipse(cx, cy, 118, 42, Math.PI / 2, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#0e1d42";
    ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#7fb2ff";
    ctx.beginPath(); ctx.arc(cx + 88, cy - 28, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff4a57";
    ctx.beginPath(); ctx.arc(cx - 72, cy + 32, 6, 0, Math.PI * 2); ctx.fill();
  } else if (themeIndex % 3 === 1) {
    // Meridian globe + speech rings
    const cx = w / 2, cy = 286;
    ctx.strokeStyle = "#12327d";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, 86, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(28,75,176,0.65)";
    ctx.beginPath(); ctx.ellipse(cx, cy, 42, 86, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 86, cy); ctx.lineTo(cx + 86, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 74, cy - 44); ctx.lineTo(cx + 74, cy - 44); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 74, cy + 44); ctx.lineTo(cx + 74, cy + 44); ctx.stroke();
    ctx.fillStyle = "#ff4a57";
    ctx.beginPath(); ctx.arc(cx + 12, cy + 2, 6, 0, Math.PI * 2); ctx.fill();
  } else {
    // Progressive pathway bar chart / steps
    const bars = [
      [82, 336, 74, 46, "#7fb2ff"],
      [172, 304, 74, 78, "#4d8dff"],
      [262, 266, 74, 116, "#12327d"],
      [352, 224, 74, 158, "#ff4a57"]
    ];
    bars.forEach(([x, y, bw, bh, color]) => {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, bw, bh);
    });
    ctx.strokeStyle = "#0e1d42";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(68, 384);
    ctx.lineTo(444, 384);
    ctx.stroke();
  }

  // Clean body text lines (two neat editorial columns)
  ctx.fillStyle = "rgba(23,34,59,0.22)";
  const colW = 186;
  for (let row = 0; row < 10; row++) {
    const y = 432 + row * 19;
    const w1 = row === 9 ? colW * 0.62 : colW;
    const w2 = row === 9 ? colW * 0.78 : colW;
    ctx.fillRect(58, y, w1, 6);
    ctx.fillRect(268, y, w2, 6);
  }

  // Page footer numeral
  ctx.fillStyle = "rgba(18,50,125,0.45)";
  ctx.textAlign = "center";
  ctx.font = "600 13px Inter, Arial, sans-serif";
  ctx.fillText(String(themeIndex + 1).padStart(2, "0"), w / 2, h - 48);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  if (mirrorX) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.repeat.x = -1;
    tex.offset.x = 1;
  }
  return tex;
}

function makeParticleTex(THREE) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.4, "rgba(255,255,255,0.65)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/* ---------- Main 3D Scene Builder ---------- */
async function build(el) {
  if (!hasWebGL()) return;
  const [{ THREE, RoomEnvironment }] = await Promise.all([
    Promise.all([
      import("./vendor/three/three.module.min.js"),
      import("./vendor/three/RoomEnvironment.js")
    ]).then(([t, env]) => ({ THREE: t, RoomEnvironment: env.RoomEnvironment }))
  ]);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const canvas = renderer.domElement;
  canvas.className = "book3d-canvas";
  el.appendChild(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.set(0, 1.85, 5.25);
  camera.lookAt(0, 0.08, 0);

  // Studio 3-point lighting tuned for NODIFS dark theme
  scene.add(new THREE.AmbientLight(0xdbe6ff, 0.45));
  const key = new THREE.DirectionalLight(0xfff5e6, 2.2);
  key.position.set(3.2, 5.2, 4.0);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fb2ff, 1.35);
  rim.position.set(-4.0, 2.6, 2.5);
  scene.add(rim);
  const under = new THREE.PointLight(0xff4a57, 0.85, 9);
  under.position.set(0, -1.8, 2.0);
  scene.add(under);

  const stage = new THREE.Group();
  const book = new THREE.Group();
  stage.add(book);
  scene.add(stage);

  // Book dimensions
  const W = 1.55, H = 2.15;
  const CW = 1.62, CH = 2.29, CT = 0.055;
  const stackH = 0.13;

  // Textures & materials
  const frontTex = makeCoverTexture(THREE, true);
  const backTex = makeCoverTexture(THREE, false);
  const edgeTex = makeEdgeTexture(THREE);
  const pageTexes = [0, 1, 2].map(i => makePageTexture(THREE, i, false));
  const pageTexesMirrored = [0, 1, 2].map(i => makePageTexture(THREE, i, true));

  const coverNavyMat = new THREE.MeshStandardMaterial({ color: 0x0e2358, roughness: 0.48, metalness: 0.22 });
  const frontFaceMat = new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.42, metalness: 0.25 });
  const backFaceMat = new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.46, metalness: 0.22 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd9b46c, roughness: 0.24, metalness: 0.85 });
  const edgeMat = new THREE.MeshStandardMaterial({ map: edgeTex, roughness: 0.9, metalness: 0.0 });
  const rightStackTopMat = new THREE.MeshStandardMaterial({ map: pageTexes[0], roughness: 0.86, metalness: 0.0 });
  const leftStackInnerMat = new THREE.MeshStandardMaterial({ map: pageTexesMirrored[1], roughness: 0.86, metalness: 0.0 });

  // Spine with 4 metallic gold-foil ribs
  const spineGeo = new THREE.CylinderGeometry(0.11, 0.11, CH, 20, 1, false, Math.PI * 0.5, Math.PI);
  spineGeo.rotateX(Math.PI / 2);
  const spine = new THREE.Mesh(spineGeo, coverNavyMat);
  spine.position.set(0, -0.02, 0);
  book.add(spine);

  [-0.82, -0.28, 0.28, 0.82].forEach(zPos => {
    const ribGeo = new THREE.CylinderGeometry(0.118, 0.118, 0.032, 16, 1, false, Math.PI * 0.5, Math.PI);
    ribGeo.rotateX(Math.PI / 2);
    const rib = new THREE.Mesh(ribGeo, goldMat);
    rib.position.set(0, -0.02, zPos);
    book.add(rib);
  });

  // Right wing (back cover + right page stack)
  const rightWing = new THREE.Group();
  rightWing.position.set(0.04, 0, 0);
  const rightCover = new THREE.Mesh(
    new THREE.BoxGeometry(CW, CT, CH),
    [coverNavyMat, coverNavyMat, coverNavyMat, backFaceMat, coverNavyMat, coverNavyMat]
  );
  rightCover.position.set(CW / 2, 0, 0);
  rightWing.add(rightCover);

  const rightStack = new THREE.Mesh(
    new THREE.BoxGeometry(W, stackH, H),
    [edgeMat, edgeMat, rightStackTopMat, edgeMat, edgeMat, edgeMat]
  );
  rightStack.position.set(W / 2, CT / 2 + stackH / 2, 0);
  rightWing.add(rightStack);
  book.add(rightWing);

  // Left wing (front cover on top when closed, inner page stack faces +Y when opened)
  const leftWing = new THREE.Group();
  leftWing.position.set(-0.04, 0, 0);
  const leftCover = new THREE.Mesh(
    new THREE.BoxGeometry(CW, CT, CH),
    [coverNavyMat, coverNavyMat, frontFaceMat, coverNavyMat, coverNavyMat, coverNavyMat]
  );
  leftCover.position.set(CW / 2, 0, 0);
  leftWing.add(leftCover);

  const leftStack = new THREE.Mesh(
    new THREE.BoxGeometry(W, stackH, H),
    [edgeMat, edgeMat, edgeMat, leftStackInnerMat, edgeMat, edgeMat]
  );
  leftStack.position.set(W / 2, -(CT / 2 + stackH / 2), 0);
  leftWing.add(leftStack);
  book.add(leftWing);

  // 6 curved turning pages (double-sided with un-mirrored front/back faces)
  const SEG_X = 24;
  const basePageY = CT / 2 + stackH + 0.01;
  const pages = [];

  for (let i = 0; i < 6; i++) {
    const pivot = new THREE.Group();
    pivot.position.set(0, basePageY, 0);

    const gFront = new THREE.PlaneGeometry(W, H, SEG_X, 2);
    gFront.rotateX(-Math.PI / 2);
    gFront.translate(W / 2, 0.0015, 0);

    const gBack = new THREE.PlaneGeometry(W, H, SEG_X, 2);
    gBack.rotateX(Math.PI / 2);
    gBack.translate(W / 2, -0.0015, 0);

    const frontMat = new THREE.MeshStandardMaterial({
      map: pageTexes[i % 3],
      roughness: 0.86,
      metalness: 0.0,
      side: THREE.FrontSide
    });
    const backMat = new THREE.MeshStandardMaterial({
      map: pageTexes[(i + 1) % 3],
      roughness: 0.86,
      metalness: 0.0,
      side: THREE.FrontSide
    });

    const mFront = new THREE.Mesh(gFront, frontMat);
    const mBack = new THREE.Mesh(gBack, backMat);
    pivot.add(mFront, mBack);
    book.add(pivot);

    pages.push({
      pivot,
      gFront,
      gBack,
      baseFront: new Float32Array(gFront.attributes.position.array),
      baseBack: new Float32Array(gBack.attributes.position.array),
      lastProgress: -1
    });
  }

  function deformPage(p, progress, rightRest, leftRest, idx) {
    const clamped = Math.min(Math.max(progress, 0), 1);
    const angle = rightRest + clamped * (leftRest - rightRest);
    p.pivot.rotation.z = angle;

    // Slight resting stack offset so pages never z-fight
    const stackOffset = (1 - clamped) * ((6 - idx) * 0.0032) + clamped * (idx * 0.0032);
    p.pivot.position.y = basePageY + stackOffset;

    if (Math.abs(clamped - p.lastProgress) < 0.0005) return;
    p.lastProgress = clamped;

    const curlStrength = Math.sin(clamped * Math.PI) * 0.34;
    const wave = 0.045 * (1 - 2 * Math.abs(clamped - 0.5));
    const applyBend = (geo, base) => {
      const pos = geo.attributes.position;
      for (let v = 0; v < pos.count; v++) {
        const bx = base[v * 3];
        const by = base[v * 3 + 1];
        const u = Math.min(Math.max(bx / W, 0), 1);
        const arch = Math.sin(u * Math.PI) * curlStrength + Math.sin(u * Math.PI) * wave;
        pos.setY(v, by + arch);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    };
    applyBend(p.gFront, p.baseFront);
    applyBend(p.gBack, p.baseBack);
  }

  // Delicate sky-blue orbital ring behind the book
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.2, 0.0055, 8, 96),
    new THREE.MeshBasicMaterial({ color: 0x7fb2ff, transparent: true, opacity: 0.22, depthWrite: false })
  );
  ring.rotation.x = Math.PI * 0.36;
  ring.rotation.y = 0.22;
  ring.position.set(0, -0.04, -0.25);
  stage.add(ring);

  // Soft luminous particles rising gently from the pages
  const P_COUNT = 78;
  const pPos = new Float32Array(P_COUNT * 3);
  const pCol = new Float32Array(P_COUNT * 3);
  const pSpeed = new Float32Array(P_COUNT);
  const pPhase = new Float32Array(P_COUNT);
  const palette = [new THREE.Color(0x7fb2ff), new THREE.Color(0xf4d58d), new THREE.Color(0xff4a57)];
  for (let i = 0; i < P_COUNT; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 3.4;
    pPos[i * 3 + 1] = Math.random() * 2.2 - 0.1;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 2.0;
    const col = palette[i % palette.length];
    pCol[i * 3] = col.r; pCol[i * 3 + 1] = col.g; pCol[i * 3 + 2] = col.b;
    pSpeed[i] = 0.16 + Math.random() * 0.22;
    pPhase[i] = Math.random() * Math.PI * 2;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      size: 0.085,
      map: makeParticleTex(THREE),
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  stage.add(particles);

  // Gentle initial pose so the open spread faces the viewer cleanly
  stage.rotation.x = 0.14;
  stage.rotation.y = -0.22;

  function resize() {
    const w = el.clientWidth || 1, h = el.clientHeight || 1;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(el);
  resize();

  let pointerX = 0, pointerY = 0;
  addEventListener("pointermove", e => {
    pointerX = e.clientX / innerWidth - 0.5;
    pointerY = e.clientY / innerHeight - 0.5;
  }, { passive: true });

  const closedY = CT + stackH * 2;
  const openDuration = 2.4;
  const turnCycle = 2.8;
  const easeOutCubic = x => 1 - Math.pow(1 - x, 3);
  const easeInOutSine = x => -(Math.cos(Math.PI * x) - 1) / 2;

  function updateScene(elapsed) {
    const openT = reduceMotion ? 1 : Math.min(elapsed / openDuration, 1);
    const open = 0.05 + 0.95 * easeOutCubic(openT);

    const rightRest = 0.16 * open;
    const leftRest = 0.08 + (Math.PI - 0.24) * open;
    rightWing.rotation.z = rightRest;
    leftWing.rotation.z = leftRest;
    leftWing.position.y = closedY * (1 - open);

    // Subtle float and breathing once open
    const floatY = reduceMotion ? 0 : Math.sin(elapsed * 1.1) * 0.075;
    book.position.y = floatY;
    book.rotation.z = reduceMotion ? 0 : Math.sin(elapsed * 0.55) * 0.025;
    ring.rotation.z = reduceMotion ? 0 : elapsed * 0.12;

    // Mouse parallax
    const targetX = 0.14 + (reduceMotion ? 0 : pointerY * 0.18);
    const targetY = -0.22 + (reduceMotion ? 0 : pointerX * 0.28);
    stage.rotation.x += (targetX - stage.rotation.x) * (reduceMotion ? 1 : 0.06);
    stage.rotation.y += (targetY - stage.rotation.y) * (reduceMotion ? 1 : 0.06);

    // Sequential page turns after opening completes
    const afterOpen = Math.max(0, elapsed - openDuration);
    const cyclePos = (afterOpen / turnCycle) % (pages.length + 1.4);

    pages.forEach((p, idx) => {
      if (reduceMotion) {
        deformPage(p, idx < 2 ? 1 : idx === 2 ? 0.42 : 0, rightRest, leftRest, idx);
        return;
      }
      if (openT < 1) {
        deformPage(p, 0, rightRest, leftRest, idx);
        return;
      }
      // Reset wave cleanly at the end of the cycle
      if (cyclePos >= pages.length) {
        const resetP = Math.min((cyclePos - pages.length) / 1.1, 1);
        const eased = 1 - easeInOutSine(resetP);
        deformPage(p, eased, rightRest, leftRest, idx);
      } else {
        const local = Math.min(Math.max(cyclePos - idx, 0), 1);
        deformPage(p, easeInOutSine(local), rightRest, leftRest, idx);
      }
    });

    // Drift particles upward gently
    if (!reduceMotion) {
      const posAttr = pGeo.attributes.position;
      for (let i = 0; i < P_COUNT; i++) {
        let y = posAttr.getY(i) + pSpeed[i] * 0.016;
        if (y > 2.2) y = -0.1;
        const x = pPos[i * 3] + Math.sin(elapsed * 0.7 + pPhase[i]) * 0.0025;
        posAttr.setXY(i, x, y);
      }
      posAttr.needsUpdate = true;
    }

    renderer.render(scene, camera);
  }

  const clock = new THREE.Clock();
  let totalTime = 0, running = false, frame = 0;
  function loop() {
    if (!running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    totalTime += dt;
    updateScene(totalTime);
    frame = requestAnimationFrame(loop);
  }
  const play = () => {
    if (running || reduceMotion) return;
    running = true;
    clock.getDelta();
    frame = requestAnimationFrame(loop);
  };
  const stop = () => {
    running = false;
    cancelAnimationFrame(frame);
  };

  updateScene(reduceMotion ? openDuration + 1 : 0);
  el.classList.add("is-ready");

  let visible = false;
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    visible && !document.hidden ? play() : stop();
  }).observe(el);
  document.addEventListener("visibilitychange", () => {
    visible && !document.hidden ? play() : stop();
  });
}

document.querySelectorAll("[data-book3d]").forEach(el => build(el).catch(err => console.warn("book3d:", err)));
