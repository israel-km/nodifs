/* NODIFS – Bespoke Three.js 3D hero animations for sub-pages.
   Uses the locally vendored Three.js copy (no external dependencies).
   Usage: <div class="hero-scene3d" data-hero3d="news|contact|gallery|team" aria-hidden="true"></div>
          + <script type="module" src="js/hero3d.js"></script>
   Without WebGL the container stays empty; with "reduce motion" a crisp static frame is shown. */

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch (_) {
    return false;
  }
}

/* ---------- Shared helpers ---------- */
function makeParticleTex(THREE) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const ctx = c.getContext("2d");
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.45, "rgba(255,255,255,0.65)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function addMotes(THREE, parent, count = 64, spread = [4.4, 3.0, 2.4]) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const speed = new Float32Array(count);
  const phase = new Float32Array(count);
  const palette = [new THREE.Color(0x7fb2ff), new THREE.Color(0xf4d58d), new THREE.Color(0xff4a57)];
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * spread[0];
    pos[i * 3 + 1] = (Math.random() - 0.5) * spread[1];
    pos[i * 3 + 2] = (Math.random() - 0.5) * spread[2];
    const c = palette[i % palette.length];
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    speed[i] = 0.08 + Math.random() * 0.16;
    phase[i] = Math.random() * Math.PI * 2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const points = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      size: 0.075,
      map: makeParticleTex(THREE),
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  parent.add(points);

  return elapsed => {
    const attr = geo.attributes.position;
    const halfY = spread[1] / 2;
    for (let i = 0; i < count; i++) {
      let y = attr.getY(i) + speed[i] * 0.014;
      if (y > halfY) y = -halfY;
      const x = pos[i * 3] + Math.sin(elapsed * 0.6 + phase[i]) * 0.04;
      attr.setXY(i, x, y);
    }
    attr.needsUpdate = true;
  };
}

function makePressCardTexture(THREE, cfg) {
  const w = 512, h = 640;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d");

  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, cfg.dark ? "#132347" : "#f8f4ec");
  bg.addColorStop(1, cfg.dark ? "#091229" : "#ebe4d6");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = cfg.dark ? "rgba(127,178,255,0.35)" : "rgba(18,50,125,0.16)";
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, w - 40, h - 40);

  // Masthead bar
  ctx.fillStyle = cfg.accent;
  ctx.fillRect(42, 48, 86, 6);
  ctx.fillStyle = cfg.dark ? "#7fb2ff" : "#12327d";
  ctx.fillRect(136, 48, 34, 6);

  ctx.fillStyle = cfg.dark ? "rgba(217,225,245,0.75)" : "#5c667d";
  ctx.font = "700 16px Inter, Arial, sans-serif";
  ctx.fillText(cfg.kicker, 42, 92);

  ctx.fillStyle = cfg.dark ? "#f4f1ea" : "#0e1d42";
  ctx.font = "700 34px Georgia, serif";
  cfg.titleLines.forEach((line, i) => ctx.fillText(line, 42, 140 + i * 40));

  // Geometric editorial visual block
  const bx = 42, by = 228, bw = w - 84, bh = 166;
  const boxGrad = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
  boxGrad.addColorStop(0, cfg.visualA);
  boxGrad.addColorStop(1, cfg.visualB);
  ctx.fillStyle = boxGrad;
  ctx.fillRect(bx, by, bw, bh);

  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(bx + bw / 2, by + bh / 2, 44, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx + 26, by + bh - 26);
  ctx.lineTo(bx + 120, by + 70);
  ctx.lineTo(bx + 220, by + 118);
  ctx.lineTo(bx + bw - 36, by + 44);
  ctx.stroke();

  // Crisp editorial column lines
  ctx.fillStyle = cfg.dark ? "rgba(241,238,231,0.22)" : "rgba(23,34,59,0.22)";
  const colW = 198;
  for (let row = 0; row < 7; row++) {
    const y = 428 + row * 22;
    ctx.fillRect(42, y, row === 6 ? colW * 0.6 : colW, 8);
    ctx.fillRect(272, y, row === 6 ? colW * 0.75 : colW, 8);
  }

  ctx.fillStyle = cfg.accent;
  ctx.font = "700 14px Inter, Arial, sans-serif";
  ctx.fillText("NODIFS · KAMPALA", 42, h - 38);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/* ---------- 1. NEWS: Floating Press Cards & Broadcast Signal Rings ---------- */
function buildNewsScene(THREE, stage, camera) {
  camera.position.set(0, 0.25, 5.5);
  camera.lookAt(0, 0, 0);

  const updateMotes = addMotes(THREE, stage, 60, [4.8, 3.2, 2.2]);

  const cardsGroup = new THREE.Group();
  stage.add(cardsGroup);

  const sideMat = new THREE.MeshStandardMaterial({ color: 0x0d1a3a, roughness: 0.4, metalness: 0.35 });
  const specs = [
    {
      x: 0, y: 0.08, z: 0.32, rx: 0.02, ry: -0.1, rz: 0, w: 1.75, h: 2.18, d: 0.06, phase: 0,
      cfg: { dark: false, accent: "#e63946", kicker: "CAMPUS PRESS", titleLines: ["NODIFS", "Chronicle"], visualA: "#12327d", visualB: "#1c4bb0" }
    },
    {
      x: -1.18, y: -0.18, z: -0.35, rx: 0.06, ry: 0.38, rz: 0.08, w: 1.38, h: 1.72, d: 0.05, phase: 1.8,
      cfg: { dark: true, accent: "#ff4a57", kicker: "ANNOUNCEMENTS", titleLines: ["School", "Updates"], visualA: "#163b8c", visualB: "#0b1a3f" }
    },
    {
      x: 1.18, y: 0.26, z: -0.45, rx: -0.05, ry: -0.42, rz: -0.08, w: 1.38, h: 1.72, d: 0.05, phase: 3.4,
      cfg: { dark: true, accent: "#d9b46c", kicker: "EVENTS & HONORS", titleLines: ["Campus", "Moments"], visualA: "#213f82", visualB: "#0f1c3a" }
    }
  ];

  const cardMeshes = specs.map(s => {
    const frontMat = new THREE.MeshStandardMaterial({
      map: makePressCardTexture(THREE, s.cfg),
      roughness: 0.55,
      metalness: 0.08
    });
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(s.w, s.h, s.d),
      [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat]
    );
    mesh.position.set(s.x, s.y, s.z);
    mesh.rotation.set(s.rx, s.ry, s.rz);
    cardsGroup.add(mesh);
    return { mesh, spec: s };
  });

  // Pulsing concentric broadcast signal rings behind the cards
  const pulseRings = [0, 0.5].map((offset, idx) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.15, 1.19, 64),
      new THREE.MeshBasicMaterial({
        color: idx === 0 ? 0x7fb2ff : 0xff4a57,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false
      })
    );
    ring.position.set(0, 0.04, -0.85);
    ring.userData.offset = offset;
    stage.add(ring);
    return ring;
  });

  // Subtle orbiting signal track & dot
  const track = new THREE.Mesh(
    new THREE.TorusGeometry(2.02, 0.008, 8, 96),
    new THREE.MeshBasicMaterial({ color: 0x7fb2ff, transparent: true, opacity: 0.25, depthWrite: false })
  );
  track.rotation.x = Math.PI * 0.42;
  track.rotation.y = 0.25;
  stage.add(track);

  const signalDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xff4a57 })
  );
  track.add(signalDot);

  return (t, pointerX, pointerY) => {
    cardMeshes.forEach(({ mesh, spec }) => {
      mesh.position.y = spec.y + Math.sin(t * 1.1 + spec.phase) * 0.09;
      mesh.rotation.z = spec.rz + Math.sin(t * 0.7 + spec.phase) * 0.025;
    });

    pulseRings.forEach(ring => {
      const p = reduceMotion ? 0.35 + ring.userData.offset * 0.5 : (t * 0.36 + ring.userData.offset) % 1;
      ring.scale.setScalar(0.85 + p * 1.15);
      ring.material.opacity = (1 - p) * 0.45;
    });

    const a = t * 0.85;
    signalDot.position.set(Math.cos(a) * 2.02, Math.sin(a) * 2.02, 0);

    const tx = pointerY * 0.14;
    const ty = -0.1 + pointerX * 0.26;
    stage.rotation.x += (tx - stage.rotation.x) * (reduceMotion ? 1 : 0.06);
    stage.rotation.y += (ty - stage.rotation.y) * (reduceMotion ? 1 : 0.06);
    if (!reduceMotion) updateMotes(t);
  };
}

/* ---------- 2. CONTACT: Kampala Beacon & Orbiting Origami Paper Plane ---------- */
function buildContactScene(THREE, stage, camera) {
  camera.position.set(0, 1.35, 5.2);
  camera.lookAt(0, 0.08, 0);

  const updateMotes = addMotes(THREE, stage, 58, [4.6, 2.8, 2.2]);

  // Equatorial tilted base disc
  const baseGroup = new THREE.Group();
  baseGroup.position.y = -0.68;
  stage.add(baseGroup);

  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.38, 1.48, 0.08, 64),
    new THREE.MeshStandardMaterial({ color: 0x0d1c42, roughness: 0.42, metalness: 0.45 })
  );
  baseGroup.add(disc);

  // Latitude rings on top of base disc
  [0.52, 0.88, 1.24].forEach((r, idx) => {
    const lat = new THREE.Mesh(
      new THREE.RingGeometry(r, r + 0.018, 64),
      new THREE.MeshBasicMaterial({
        color: idx === 1 ? 0xd9b46c : 0x7fb2ff,
        transparent: true,
        opacity: idx === 1 ? 0.55 : 0.3,
        side: THREE.DoubleSide
      })
    );
    lat.rotation.x = -Math.PI / 2;
    lat.position.y = 0.043;
    baseGroup.add(lat);
  });

  // Pulsing radar waves radiating from the beacon base
  const radarRings = [0, 0.5].map(offset => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.28, 0.32, 48),
      new THREE.MeshBasicMaterial({ color: 0xff4a57, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.048;
    ring.userData.offset = offset;
    baseGroup.add(ring);
    return ring;
  });

  // Sculpted 3D metallic location pin
  const pin = new THREE.Group();
  pin.position.y = 0.14;
  stage.add(pin);

  const crimsonMat = new THREE.MeshStandardMaterial({ color: 0xff4a57, roughness: 0.25, metalness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd9b46c, roughness: 0.25, metalness: 0.85 });

  const pinHead = new THREE.Mesh(new THREE.SphereGeometry(0.42, 32, 32), crimsonMat);
  pinHead.position.y = 0.42;
  pin.add(pinHead);

  const pinHalo = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.025, 12, 48), goldMat);
  pinHalo.position.y = 0.42;
  pin.add(pinHalo);

  const pinCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0xf6f1e7, roughness: 0.2, metalness: 0.15, emissive: 0x7fb2ff, emissiveIntensity: 0.35 })
  );
  pinCore.position.set(0, 0.42, 0.35);
  pin.add(pinCore);

  const pinTip = new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.88, 32), crimsonMat);
  pinTip.rotation.x = Math.PI;
  pinTip.position.y = -0.14;
  pin.add(pinTip);

  // Subtle inclined flight orbit path
  const orbitGroup = new THREE.Group();
  orbitGroup.rotation.set(0.24, 0, -0.22);
  orbitGroup.position.y = 0.25;
  stage.add(orbitGroup);

  const rx = 1.92, rz = 1.48;
  const pathPts = [];
  for (let i = 0; i <= 96; i++) {
    const a = (i / 96) * Math.PI * 2;
    pathPts.push(new THREE.Vector3(Math.cos(a) * rx, 0, Math.sin(a) * rz));
  }
  const flightLine = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pathPts),
    new THREE.LineBasicMaterial({ color: 0x7fb2ff, transparent: true, opacity: 0.32 })
  );
  orbitGroup.add(flightLine);

  // Folded 3D origami paper airplane (+Z nose forward)
  const plane = new THREE.Group();
  const planeVerts = new Float32Array([
    // Left upper wing
    0, 0, 0.42,   -0.28, 0.06, -0.24,  -0.06, 0.02, -0.2,
    // Right upper wing
    0, 0, 0.42,    0.06, 0.02, -0.2,    0.28, 0.06, -0.24,
    // Left keel
    0, 0, 0.42,   -0.06, 0.02, -0.2,    0, -0.14, -0.22,
    // Right keel
    0, 0, 0.42,    0, -0.14, -0.22,      0.06, 0.02, -0.2
  ]);
  const planeGeo = new THREE.BufferGeometry();
  planeGeo.setAttribute("position", new THREE.BufferAttribute(planeVerts, 3));
  planeGeo.computeVertexNormals();
  const planeMesh = new THREE.Mesh(
    planeGeo,
    new THREE.MeshStandardMaterial({ color: 0xf6f1e7, roughness: 0.42, metalness: 0.1, side: THREE.DoubleSide })
  );
  const stripeGeo = new THREE.BufferGeometry();
  stripeGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([
    0, 0.008, 0.42, -0.06, 0.025, -0.2, 0.06, 0.025, -0.2
  ]), 3));
  stripeGeo.computeVertexNormals();
  const stripeMesh = new THREE.Mesh(
    stripeGeo,
    new THREE.MeshBasicMaterial({ color: 0xff4a57, side: THREE.DoubleSide })
  );
  plane.add(planeMesh, stripeMesh);
  plane.scale.setScalar(1.22);
  orbitGroup.add(plane);

  return (t, pointerX, pointerY) => {
    pin.position.y = 0.16 + (reduceMotion ? 0 : Math.sin(t * 1.6) * 0.11);
    pin.rotation.y = reduceMotion ? -0.35 : t * 0.45;

    radarRings.forEach(ring => {
      const p = reduceMotion ? 0.35 + ring.userData.offset * 0.5 : (t * 0.48 + ring.userData.offset) % 1;
      ring.scale.setScalar(0.85 + p * 3.4);
      ring.material.opacity = (1 - p) * 0.72;
    });

    const a = reduceMotion ? 0.85 : t * 0.78;
    const x = Math.cos(a) * rx;
    const z = Math.sin(a) * rz;
    const nextA = a + 0.05;
    plane.position.set(x, Math.sin(a * 2) * 0.08, z);
    plane.lookAt(orbitGroup.localToWorld(new THREE.Vector3(Math.cos(nextA) * rx, Math.sin(nextA * 2) * 0.08, Math.sin(nextA) * rz)));
    plane.rotateZ(-0.28);

    const tx = 0.1 + pointerY * 0.18;
    const ty = pointerX * 0.3;
    stage.rotation.x += (tx - stage.rotation.x) * (reduceMotion ? 1 : 0.06);
    stage.rotation.y += (ty - stage.rotation.y) * (reduceMotion ? 1 : 0.06);
    if (!reduceMotion) updateMotes(t);
  };
}

/* ---------- 3. GALLERY: Floating Museum Photo Frames & Aperture Ring ---------- */
function buildGalleryScene(THREE, stage, camera) {
  camera.position.set(0, 0.35, 5.4);
  camera.lookAt(0, 0, 0);

  const updateMotes = addMotes(THREE, stage, 56, [4.8, 3.0, 2.2]);

  // Central brushed-gold aperture ring
  const aperture = new THREE.Group();
  stage.add(aperture);
  const goldRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.032, 16, 64),
    new THREE.MeshStandardMaterial({ color: 0xd9b46c, roughness: 0.24, metalness: 0.86 })
  );
  const skyRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.76, 0.015, 12, 64),
    new THREE.MeshStandardMaterial({ color: 0x7fb2ff, roughness: 0.28, metalness: 0.72 })
  );
  aperture.add(goldRing, skyRing);

  // Orbiting museum frames carrying real NODIFS photos
  const photos = [
    "images/School.JPG",
    "images/Outview.JPG",
    "images/home-hero.jpg",
    "images/B24FA10E-778E-4786-AA22-E3AD9CD4114D.JPG",
    "images/E0EE3BE6-39F1-4DD2-8FB4-1BB7F97BF2E3.JPG"
  ];
  const carousel = new THREE.Group();
  carousel.rotation.x = 0.14;
  stage.add(carousel);

  const loader = new THREE.TextureLoader();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x101c3a, roughness: 0.38, metalness: 0.55 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0xd9b46c, roughness: 0.28, metalness: 0.85 });

  const radius = 1.72;
  const frames = photos.map((src, i) => {
    const angle = (i / photos.length) * Math.PI * 2;
    const holder = new THREE.Group();
    const baseY = Math.sin(angle * 2) * 0.18;
    holder.position.set(Math.sin(angle) * radius, baseY, Math.cos(angle) * radius);
    holder.lookAt(0, baseY, 0);
    holder.rotateY(Math.PI);

    // Outer frame & gold inner mat
    const backing = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.88, 0.055), frameMat);
    const goldMat = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.78, 0.06), trimMat);
    const photoMat = new THREE.MeshStandardMaterial({ color: 0x1a284b, roughness: 0.65, metalness: 0.05 });
    const photoPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.7), photoMat);
    photoPlane.position.z = 0.032;

    loader.load(src, tex => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      photoMat.color.set(0xffffff);
      photoMat.map = tex;
      photoMat.needsUpdate = true;
    });

    holder.add(backing, goldMat, photoPlane);
    carousel.add(holder);
    return { holder, baseY, phase: i * 1.25 };
  });

  return (t, pointerX, pointerY) => {
    carousel.rotation.y = reduceMotion ? -0.35 : t * 0.22;
    aperture.rotation.z = reduceMotion ? 0.2 : -t * 0.18;
    aperture.rotation.y = reduceMotion ? 0.35 : Math.sin(t * 0.45) * 0.4;

    frames.forEach(({ holder, baseY, phase }) => {
      holder.position.y = baseY + (reduceMotion ? 0 : Math.sin(t * 1.05 + phase) * 0.08);
    });

    const tx = pointerY * 0.16;
    const ty = pointerX * 0.26;
    stage.rotation.x += (tx - stage.rotation.x) * (reduceMotion ? 1 : 0.06);
    stage.rotation.y += (ty - stage.rotation.y) * (reduceMotion ? 1 : 0.06);
    if (!reduceMotion) updateMotes(t);
  };
}

/* ---------- 4. TEAM: Leadership Constellation & Interlocking Gimbal Rings ---------- */
function buildTeamScene(THREE, stage, camera) {
  camera.position.set(0, 0.2, 5.25);
  camera.lookAt(0, 0, 0);

  const updateMotes = addMotes(THREE, stage, 50, [4.6, 3.0, 2.2]);

  // Dual-layer luminous icosahedral core
  const core = new THREE.Group();
  stage.add(core);

  const innerCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.46, 0),
    new THREE.MeshStandardMaterial({
      color: 0x16357f,
      roughness: 0.22,
      metalness: 0.78,
      emissive: 0x12327d,
      emissiveIntensity: 0.45
    })
  );
  const wireCore = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.62, 1),
    new THREE.MeshBasicMaterial({ color: 0x7fb2ff, wireframe: true, transparent: true, opacity: 0.4 })
  );
  core.add(innerCore, wireCore);

  // Three interlocking metallic gimbal rings (gold, sky, crimson)
  const rGold = new THREE.Mesh(
    new THREE.TorusGeometry(1.06, 0.02, 14, 72),
    new THREE.MeshStandardMaterial({ color: 0xd9b46c, roughness: 0.24, metalness: 0.88 })
  );
  const rSky = new THREE.Mesh(
    new THREE.TorusGeometry(1.32, 0.017, 14, 72),
    new THREE.MeshStandardMaterial({ color: 0x7fb2ff, roughness: 0.28, metalness: 0.78 })
  );
  const rRed = new THREE.Mesh(
    new THREE.TorusGeometry(1.58, 0.015, 14, 72),
    new THREE.MeshStandardMaterial({ color: 0xff4a57, roughness: 0.3, metalness: 0.72 })
  );
  rGold.rotation.set(0.65, 0.25, 0);
  rSky.rotation.set(-0.55, 0.75, 0.35);
  rRed.rotation.set(0.25, -0.65, 0.85);
  stage.add(rGold, rSky, rRed);

  // 13 luminous team nodes (representing NODIFS's 13 team members) + dynamic links
  const NODE_COUNT = 13;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  const nodePalette = [0xf4d58d, 0x7fb2ff, 0xff4a57];
  const nodeGroup = new THREE.Group();
  stage.add(nodeGroup);

  const nodes = [];
  for (let i = 0; i < NODE_COUNT; i++) {
    const y = 1 - (i / (NODE_COUNT - 1)) * 2;
    const rad = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const dist = 1.62 + (i % 3) * 0.16;
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(i === 0 ? 0.095 : 0.068, 16, 16),
      new THREE.MeshStandardMaterial({
        color: nodePalette[i % nodePalette.length],
        emissive: nodePalette[i % nodePalette.length],
        emissiveIntensity: 0.65,
        roughness: 0.2,
        metalness: 0.4
      })
    );
    const base = new THREE.Vector3(Math.cos(theta) * rad * dist, y * dist * 0.82, Math.sin(theta) * rad * dist);
    mesh.position.copy(base);
    nodeGroup.add(mesh);
    nodes.push({ mesh, base, phase: i * 0.7 });
  }

  // Constellation edges connecting nearby nodes
  const maxPairs = (NODE_COUNT * (NODE_COUNT - 1)) / 2;
  const linePositions = new Float32Array(maxPairs * 6);
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.BufferAttribute(linePositions, 3));
  const lineSegments = new THREE.LineSegments(
    lineGeo,
    new THREE.LineBasicMaterial({ color: 0x7fb2ff, transparent: true, opacity: 0.34, depthWrite: false })
  );
  nodeGroup.add(lineSegments);

  function refreshLinks() {
    let ptr = 0;
    const threshold = 1.85;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i].mesh.position;
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j].mesh.position;
        if (a.distanceTo(b) < threshold) {
          linePositions[ptr++] = a.x; linePositions[ptr++] = a.y; linePositions[ptr++] = a.z;
          linePositions[ptr++] = b.x; linePositions[ptr++] = b.y; linePositions[ptr++] = b.z;
        }
      }
    }
    lineGeo.setDrawRange(0, ptr / 3);
    lineGeo.attributes.position.needsUpdate = true;
  }

  return (t, pointerX, pointerY) => {
    core.rotation.y = reduceMotion ? 0.3 : t * 0.32;
    core.rotation.x = reduceMotion ? 0.2 : Math.sin(t * 0.45) * 0.2;

    rGold.rotation.x = 0.65 + (reduceMotion ? 0 : t * 0.28);
    rGold.rotation.y = 0.25 + (reduceMotion ? 0 : t * 0.16);
    rSky.rotation.y = 0.75 - (reduceMotion ? 0 : t * 0.22);
    rSky.rotation.z = 0.35 + (reduceMotion ? 0 : t * 0.14);
    rRed.rotation.x = 0.25 - (reduceMotion ? 0 : t * 0.18);
    rRed.rotation.z = 0.85 + (reduceMotion ? 0 : t * 0.24);

    nodeGroup.rotation.y = reduceMotion ? -0.2 : t * 0.18;
    nodes.forEach(n => {
      const bob = reduceMotion ? 0 : Math.sin(t * 1.15 + n.phase) * 0.08;
      n.mesh.position.set(n.base.x, n.base.y + bob, n.base.z);
    });
    refreshLinks();

    const tx = pointerY * 0.16;
    const ty = pointerX * 0.26;
    stage.rotation.x += (tx - stage.rotation.x) * (reduceMotion ? 1 : 0.06);
    stage.rotation.y += (ty - stage.rotation.y) * (reduceMotion ? 1 : 0.06);
    if (!reduceMotion) updateMotes(t);
  };
}

const BUILDERS = {
  news: buildNewsScene,
  contact: buildContactScene,
  gallery: buildGalleryScene,
  team: buildTeamScene
};

/* ---------- Shared Runner ---------- */
async function mount(el) {
  const kind = el.dataset.hero3d;
  const builder = BUILDERS[kind];
  if (!builder || !hasWebGL()) return;

  const [THREE, { RoomEnvironment }] = await Promise.all([
    import("./vendor/three/three.module.min.js"),
    import("./vendor/three/RoomEnvironment.js")
  ]);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  const canvas = renderer.domElement;
  canvas.className = "hero3d-canvas";
  el.appendChild(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);
  scene.add(new THREE.AmbientLight(0xdbe6ff, 0.48));
  const key = new THREE.DirectionalLight(0xfff5e6, 2.15);
  key.position.set(3.2, 4.8, 4.2);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fb2ff, 1.35);
  rim.position.set(-4.0, 2.4, 2.4);
  scene.add(rim);
  const accent = new THREE.PointLight(0xff4a57, 0.9, 10);
  accent.position.set(0, -1.8, 2.2);
  scene.add(accent);

  const stage = new THREE.Group();
  scene.add(stage);

  const tickScene = builder(THREE, stage, camera);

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

  const clock = new THREE.Clock();
  let totalTime = 0, running = false, frame = 0;
  function loop() {
    if (!running) return;
    totalTime += Math.min(clock.getDelta(), 0.05);
    tickScene(totalTime, pointerX, pointerY);
    renderer.render(scene, camera);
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

  tickScene(0, 0, 0);
  renderer.render(scene, camera);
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

document.querySelectorAll("[data-hero3d]").forEach(el => mount(el).catch(err => console.warn("hero3d:", err)));
