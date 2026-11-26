/* NODIFS – 3D world. A dotted globe that opens on Kampala, with light trails travelling out to
   the rest of the world. It turns slowly, follows the mouse a little and spins with scrolling.
   Usage: <div data-world3d></div> + <script type="module" src="js/world3d.js">. The globe fills
   the box (give it a size in CSS) and has a transparent background.
   Without WebGL the box is simply left empty; with "reduce motion" the globe stands still. */

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const KAMPALA = [32.58, 0.35];                                  /* [longitude, latitude] */

/* Rough outlines of the continents as [longitude, latitude] corners – only used to decide
   which dots are land. They are deliberately simple. */
const LAND = [
  /* Africa */ [[-17, 15], [-16, 21], [-10, 28], [-6, 35], [10, 37], [11, 33], [20, 31], [32, 31], [35, 24], [38, 18], [43, 12], [51, 12], [48, 5], [41, -2], [39, -8], [40, -15], [35, -24], [32, -29], [26, -34], [19, -35], [17, -29], [12, -17], [13, -8], [9, -1], [9, 4], [4, 6], [-4, 5], [-8, 4], [-13, 8]],
  /* Madagascar */ [[44, -25], [47, -25], [50, -15], [49, -12], [44, -17]],
  /* Europe */ [[-9, 37], [-9, 43], [-1, 44], [-4, 48], [3, 51], [8, 54], [6, 58], [6, 62], [14, 68], [26, 71], [42, 67], [60, 68], [60, 52], [50, 46], [40, 45], [28, 41], [23, 37], [20, 40], [14, 45], [16, 39], [12, 44], [7, 44], [3, 43], [0, 39], [-5, 36]],
  /* Britain */ [[-6, 50], [1, 51], [1, 53], [-2, 58], [-6, 58], [-5, 54]],
  /* Asia */ [[60, 52], [60, 68], [75, 73], [105, 77], [140, 73], [170, 69], [180, 66], [170, 60], [160, 53], [142, 54], [135, 44], [130, 42], [128, 35], [122, 39], [121, 31], [118, 24], [110, 21], [108, 12], [104, 9], [100, 13], [98, 8], [103, 2], [98, 17], [92, 22], [88, 22], [80, 15], [78, 8], [73, 16], [72, 21], [67, 25], [57, 25], [56, 27], [50, 30], [48, 29], [52, 24], [56, 24], [59, 22], [55, 17], [45, 13], [43, 13], [39, 21], [35, 28], [36, 36], [28, 37], [27, 41], [40, 41], [40, 45], [50, 46]],
  /* Japan */ [[130, 32], [136, 34], [141, 37], [142, 44], [140, 44], [138, 37], [131, 34]],
  /* Sumatra–Borneo */ [[95, 5], [100, -1], [105, -6], [115, -8], [120, -3], [118, 4], [110, 1], [104, 1]],
  /* North America */ [[-168, 66], [-156, 71], [-128, 70], [-110, 68], [-95, 72], [-82, 73], [-78, 62], [-65, 60], [-56, 53], [-66, 45], [-70, 42], [-76, 35], [-81, 31], [-80, 25], [-83, 30], [-90, 30], [-97, 26], [-97, 20], [-90, 21], [-87, 16], [-83, 10], [-78, 8], [-85, 11], [-95, 16], [-105, 20], [-110, 24], [-115, 31], [-124, 40], [-124, 48], [-135, 58], [-152, 58], [-165, 60]],
  /* Greenland */ [[-55, 60], [-42, 60], [-20, 70], [-20, 81], [-60, 82], [-72, 78], [-55, 68]],
  /* South America */ [[-78, 8], [-72, 12], [-62, 10], [-52, 5], [-50, 0], [-35, -6], [-39, -15], [-48, -26], [-57, -37], [-65, -41], [-68, -52], [-74, -52], [-73, -38], [-70, -18], [-81, -5]],
  /* Australia */ [[114, -22], [122, -17], [130, -12], [137, -12], [142, -11], [146, -19], [153, -26], [150, -37], [140, -38], [131, -32], [116, -35]]
];
/* Where the light trails land – spread around the world, no meaning beyond "everywhere". */
const TRAILS = [[2.3, 48.9], [-0.1, 51.5], [15.3, -4.3], [36.8, -1.3], [-17.4, 14.7], [28, -26.2], [55.3, 25.2], [-74, 40.7], [-73.6, 45.5], [-46.6, -23.5], [77.2, 28.6], [116.4, 39.9], [139.7, 35.7], [151.2, -33.9], [31.2, 30]];

function inPolygon(lon, lat, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > lat) !== (yj > lat) && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const isLand = (lon, lat) => LAND.some(poly => inPolygon(lon, lat, poly));

function hasWebGL() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); }
  catch (_) { return false; }
}

async function build(el) {
  if (!hasWebGL()) return;
  const THREE = await import("./vendor/three/three.module.min.js");
  const css = getComputedStyle(document.documentElement);
  const accent = new THREE.Color((css.getPropertyValue("--accent") || "#ff4a57").trim());
  const sky = new THREE.Color((css.getPropertyValue("--sky") || "#7fb2ff").trim());

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = "world3d-canvas";
  el.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
  camera.position.set(0, 0, 4.6);
  const globe = new THREE.Group();
  const tilt = new THREE.Group();                               /* mouse tilt sits outside the spin */
  tilt.add(globe);
  scene.add(tilt);

  const R = 1;
  const toVec = (lon, lat, r = R) => {
    const phi = (90 - lat) * Math.PI / 180, theta = (lon + 180) * Math.PI / 180;
    return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
  };

  /* round dot sprite */
  const dot = document.createElement("canvas");
  dot.width = dot.height = 64;
  const g = dot.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.55, "rgba(255,255,255,1)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const dotTex = new THREE.CanvasTexture(dot);

  /* evenly spread dots; land is bright, sea is faint */
  const land = [], sea = [];
  const N = 15000, golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const lat = Math.asin(y) * 180 / Math.PI;
    let lon = ((i * golden * 180 / Math.PI) % 360) - 180;
    const v = toVec(lon, lat);
    if (isLand(lon, lat)) land.push(v.x, v.y, v.z);
    else if (i % 4 === 0) sea.push(v.x, v.y, v.z);
  }
  const points = (arr, color, size, opacity) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
    return new THREE.Points(geo, new THREE.PointsMaterial({ color, size, map: dotTex, transparent: true, opacity, depthWrite: false, sizeAttenuation: true }));
  };
  globe.add(points(land, 0xf1eee7, 0.02, 0.95));
  globe.add(points(sea, sky, 0.011, 0.3));

  /* solid core hides the far side; soft glow around the edge */
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(R * 0.985, 48, 48), new THREE.MeshBasicMaterial({ color: 0x080a12 })));
  const glow = new THREE.Mesh(new THREE.SphereGeometry(R * 1.17, 48, 48), new THREE.ShaderMaterial({
    uniforms: { tint: { value: sky } },
    vertexShader: "varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform vec3 tint; varying vec3 vN; void main(){ float f = pow(max(0.0, -vN.z), 2.2) * 2.2; gl_FragColor = vec4(tint, 1.0) * f; }",
    side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false
  }));
  scene.add(glow);

  /* Kampala: a bright dot with two rings that pulse outwards */
  const home = toVec(KAMPALA[0], KAMPALA[1], R * 1.004);
  const marker = new THREE.Group();
  marker.position.copy(home);
  marker.lookAt(home.clone().multiplyScalar(2));
  marker.add(new THREE.Mesh(new THREE.CircleGeometry(0.018, 24), new THREE.MeshBasicMaterial({ color: accent })));
  const rings = [0, 0.5].map(offset => {
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.03, 0.036, 48), new THREE.MeshBasicMaterial({ color: accent, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
    ring.userData.offset = offset;
    marker.add(ring);
    return ring;
  });
  globe.add(marker);

  /* light trails from Kampala */
  const trails = TRAILS.map(([lon, lat], k) => {
    const end = toVec(lon, lat);
    const start = toVec(KAMPALA[0], KAMPALA[1]);
    const angle = start.angleTo(end);
    const mid = start.clone().add(end).normalize().multiplyScalar(R * (1 + 0.16 + angle * 0.22));
    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const geo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(72));
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.55, depthWrite: false }));
    geo.setDrawRange(0, 0);
    globe.add(line);
    const head = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex, color: 0xffffff, transparent: true, depthWrite: false }));
    head.scale.setScalar(0.035);
    globe.add(head);
    const landing = new THREE.Mesh(new THREE.CircleGeometry(0.011, 16), new THREE.MeshBasicMaterial({ color: sky, transparent: true, opacity: 0 }));
    landing.position.copy(toVec(lon, lat, R * 1.004));
    landing.lookAt(end.clone().multiplyScalar(2));
    globe.add(landing);
    return { curve, geo, line, head, landing, phase: k / TRAILS.length };
  });

  /* drifting specks of light around the globe */
  const far = [];
  for (let i = 0; i < 420; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(1.5 + Math.random() * 2.2);
    far.push(v.x, v.y, v.z);
  }
  const specks = points(far, 0xffffff, 0.012, 0.5);
  scene.add(specks);

  /* start with Kampala facing the visitor */
  const facing = -Math.atan2(home.x, home.z);
  globe.rotation.y = facing;
  tilt.rotation.x = 0.22;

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
  let spin = 0, running = false, frame = 0;
  function draw() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;
    if (!reduceMotion) spin += dt * 0.07;
    const box = el.getBoundingClientRect();
    const scrolled = (innerHeight / 2 - (box.top + box.height / 2)) / innerHeight;      /* -… at the bottom, +… at the top */
    globe.rotation.y = facing + spin + scrolled * 0.9;
    tilt.rotation.x += (0.22 + pointerY * 0.25 - tilt.rotation.x) * 0.05;
    tilt.rotation.y += (pointerX * 0.35 - tilt.rotation.y) * 0.05;
    specks.rotation.y = t * 0.01;

    rings.forEach(ring => {
      const p = (t * 0.45 + ring.userData.offset) % 1;
      ring.scale.setScalar(1 + p * 3.2);
      ring.material.opacity = (1 - p) * 0.9;
    });
    trails.forEach(tr => {
      const p = reduceMotion ? 0.72 : (t * 0.16 + tr.phase) % 1;          /* 0 → 0.6 flying, 0.6 → 1 fading */
      const fly = Math.min(p / 0.6, 1);
      const eased = 1 - Math.pow(1 - fly, 2);
      tr.geo.setDrawRange(0, Math.max(2, Math.round(eased * 72)));
      const fade = p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4;
      tr.line.material.opacity = 0.55 * fade;
      tr.head.position.copy(tr.curve.getPoint(eased));
      tr.head.material.opacity = fly < 1 ? 1 : fade;
      tr.landing.material.opacity = fly < 1 ? 0 : fade;
    });
    renderer.render(scene, camera);
  }
  const loop = () => { if (!running) return; draw(); frame = requestAnimationFrame(loop); };
  const play = () => { if (running || reduceMotion) return; running = true; clock.getDelta(); frame = requestAnimationFrame(loop); };
  const stop = () => { running = false; cancelAnimationFrame(frame); };

  draw();
  el.classList.add("is-ready");
  let visible = false;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; visible && !document.hidden ? play() : stop(); }).observe(el);
  document.addEventListener("visibilitychange", () => { visible && !document.hidden ? play() : stop(); });
  if (reduceMotion) addEventListener("scroll", () => requestAnimationFrame(draw), { passive: true });
}

document.querySelectorAll("[data-world3d]").forEach(el => build(el).catch(err => console.warn("world3d:", err)));
