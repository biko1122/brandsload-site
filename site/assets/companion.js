// Brandsload scroll companion: a small 3D stack of plates with a storefront card.
// It starts inside the hero frame, then docks at the page edge and changes shape for each section as you scroll.
import * as THREE from "./vendor/three.module.min.js";

const lab = document.querySelector("[data-lab]");
const mq = (q) => !!(window.matchMedia && matchMedia(q).matches);
const reduce = mq("(prefers-reduced-motion: reduce)");
const N = 6;

// shape of the stack per section: gap between plates, visible plates, cards shown, tilt, fan, highlight steps
const SHAPES = {
  hero:     { gap: 0.1,  vis: 4, cards: 1, tilt: 0.52, fan: 0,    steps: 0 },
  services: { gap: 0.36, vis: 6, cards: 0, tilt: 0.36, fan: 0,    steps: 6 },
  venture:  { gap: 0.13, vis: 6, cards: 0, tilt: 0.42, fan: 0,    steps: 0, grow: 1 },
  demos:    { gap: 0.1,  vis: 3, cards: 1, tilt: 0.5,  fan: 0,    steps: 0 },
  work:     { gap: 0.2,  vis: 6, cards: 0, tilt: 0.95, fan: 0.16, steps: 0 },
  process:  { gap: 0.5,  vis: 3, cards: 0, tilt: 0.36, fan: 0,    steps: 3 },
  founders: { gap: 0.14, vis: 2, cards: 0, tilt: 0.5,  fan: 0.4,  steps: 0 },
  book:     { gap: 0.08, vis: 6, cards: 0, tilt: 0.55, fan: 0,    steps: 0 },
};

function cardTexture(kind) {
  const c = document.createElement("canvas"), x = c.getContext("2d");
  if (kind === "shop") {
    c.width = 760; c.height = 500;
    x.fillStyle = "#F6EFE6"; x.fillRect(0, 0, 760, 500);
    x.strokeStyle = "#D9CBBA"; x.lineWidth = 4; x.strokeRect(2, 2, 756, 496);
    x.fillStyle = "#E3D7C8"; x.fillRect(0, 62, 760, 3);
    x.fillStyle = "#6A6058"; x.font = "500 20px ui-monospace, Consolas, monospace"; x.textAlign = "center";
    try { x.letterSpacing = "4px"; } catch (e) {}
    x.fillText("KOMRZ / STOREFRONT", 380, 40);
    x.fillStyle = "#C9A98C"; x.fillRect(30, 92, 380, 380);
    // jar
    x.fillStyle = "#3A2A22"; x.fillRect(184, 170, 72, 26);
    x.fillStyle = "#5B3A2C"; x.beginPath(); x.roundRect(150, 204, 140, 190, 26); x.fill();
    x.fillStyle = "#E9DFD2"; x.fillRect(180, 268, 80, 64);
    x.fillStyle = "#B79880"; x.fillRect(194, 286, 52, 9); x.fillRect(194, 306, 32, 9);
    // copy
    x.fillStyle = "#7B2D28"; x.fillRect(440, 130, 150, 10);
    x.fillStyle = "#221E1B"; x.fillRect(440, 168, 250, 26); x.fillRect(440, 208, 190, 26);
    x.fillStyle = "#D9CBBA"; x.fillRect(440, 268, 270, 12); x.fillRect(440, 294, 210, 12);
    x.fillStyle = "#7B2D28"; x.fillRect(440, 350, 170, 54);
    x.fillStyle = "#fff"; x.fillRect(466, 372, 118, 10);
  } else {
    c.width = 420; c.height = 280;
    x.fillStyle = "#2A2522"; x.fillRect(0, 0, 420, 280);
    x.strokeStyle = "#4A423C"; x.lineWidth = 4; x.strokeRect(2, 2, 416, 276);
    x.fillStyle = "#B5AA9E"; x.fillRect(30, 34, 150, 9);
    x.fillStyle = "#3A332E"; x.fillRect(30, 70, 360, 64);
    x.fillStyle = "#F4EEE6"; x.fillRect(48, 96, 220, 12);
    x.fillStyle = "#F4EEE6"; x.fillRect(30, 166, 320, 12); x.fillRect(30, 196, 240, 12);
    x.fillStyle = "#E2C09A"; x.fillRect(30, 232, 90, 12);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function start() {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, premultipliedAlpha: true });
    if (!renderer.getContext()) throw new Error("no webgl");
  } catch (e) { return; }
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cv = renderer.domElement;
  cv.className = "c3d"; cv.setAttribute("aria-hidden", "true");
  document.body.appendChild(cv);

  const scene = new THREE.Scene();
  const CAM_Z = 12, FOV = 30, camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  camera.position.set(0, 0, CAM_Z);
  scene.add(new THREE.HemisphereLight(0xfff4e6, 0x4a3628, 1.5));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-3, 7, 5); scene.add(key);
  const warm = new THREE.DirectionalLight(0xe2c09a, 1.1); warm.position.set(5, -1, 3); scene.add(warm);

  const rig = new THREE.Group(), tilt = new THREE.Group(), stack = new THREE.Group();
  scene.add(rig); rig.add(tilt); tilt.add(stack);

  const plates = [];
  const geo = new THREE.BoxGeometry(2.4, 0.075, 2.4);
  const c0 = new THREE.Color(0x7a5a42), c1 = new THREE.Color(0xe2c09a);
  for (let i = 0; i < N; i++) {
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c0.clone().lerp(c1, i / (N - 1)), roughness: 0.62, metalness: 0.05 }));
    m.userData = { s: i < 4 ? 1 : 0.001, out: 0 };
    stack.add(m); plates.push(m);
  }
  // maroon marker that rides on the top plate
  const marker = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.42), new THREE.MeshStandardMaterial({ color: 0x7b2d28, roughness: 0.5 }));
  stack.add(marker);

  const cards = new THREE.Group(); rig.add(cards);
  const mk = (w, h, tex, px, py, pz, ry) => {
    const g = new THREE.Group();
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }));
    sh.position.set(0.07, -0.09, -0.02);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    g.add(sh, f); g.position.set(px, py, pz); g.rotation.y = ry; g.userData = { f, sh, py };
    cards.add(g); return g;
  };
  const shop = mk(2.05, 1.35, cardTexture("shop"), -0.3, 0.72, 1.3, 0.1);
  const assist = mk(1.1, 0.73, cardTexture("assist"), 0.95, 0.12, 1.7, -0.14);

  const sections = Array.from(document.querySelectorAll("[data-c3d]"));
  const rtl = (document.documentElement.getAttribute("dir") || "").toLowerCase() === "rtl";
  let W = 0, H = 0, K = 1;
  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, W < 800 ? 1.5 : 1.75));
    renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.updateProjectionMatrix();
    K = (2 * CAM_Z * Math.tan((FOV * Math.PI) / 360)) / H; // world units per CSS pixel at z = 0
  }

  // current values, eased towards the section targets
  const cur = { gap: 0.1, cards: 1, tilt: 0.52, fan: 0, hi: -1, x: 0, y: 0, size: 300 };
  let vis = 4, steps = 0, sub = 0, clock = 0, last = 0, raf = 0, dirty = true, first = true;
  const smooth = (t) => t * t * (3 - 2 * t);
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  function dock() {
    const free = Math.max(0, (W - 1176) / 2) + Math.min(56, Math.max(20, W * 0.05));
    if (W >= 1360) { const s = Math.min(150, free * 0.68); return { x: rtl ? free / 2 : W - free / 2, y: H * 0.54, size: s }; }
    if (W >= 1024) { const s = 92; return { x: rtl ? s / 2 + 10 : W - s / 2 - 10, y: H - s / 2 - 26, size: s }; }
    const s = 54; return { x: rtl ? s / 2 + 6 : W - s / 2 - 6, y: H - 96, size: s };
  }

  function targets() {
    // which section holds the reading line (55% down the viewport)
    const line = H * 0.55; let name = "hero"; sub = 0;
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= line && r.bottom > line) { name = s.getAttribute("data-c3d"); sub = clamp01((line - r.top) / Math.max(1, r.height)); break; }
      if (r.top <= line) { name = s.getAttribute("data-c3d"); sub = 1; }
    }
    const sh = SHAPES[name] || SHAPES.hero;
    vis = sh.grow ? 1 + Math.min(N - 1, Math.floor(sub * N)) : sh.vis;
    steps = sh.steps;
    const hi = steps ? Math.min(steps - 1, Math.floor(sub * steps)) : -1;
    // position: inside the hero frame at the top, then travel to the dock
    const d = dock(); let x = d.x, y = d.y, size = d.size;
    if (lab) {
      const r = lab.getBoundingClientRect(), hero = lab.closest("section"), hh = hero ? hero.offsetHeight : H;
      const t = smooth(clamp01((window.scrollY || 0) / (hh * 0.72)));
      const lx = r.left + r.width * 0.5, ly = r.top + r.height * 0.56, ls = Math.min(r.width * 0.8, r.height * 0.98);
      x = lx + (d.x - lx) * t; y = ly + (d.y - ly) * t; size = ls + (d.size - ls) * t;
    }
    return { gap: sh.gap, cards: sh.cards, tilt: sh.tilt, fan: sh.fan, hi, x, y, size };
  }

  function update(dt) {
    const t = targets(), k = first ? 1 : 1 - Math.exp(-dt * 6);
    cur.gap += (t.gap - cur.gap) * k; cur.cards += (t.cards - cur.cards) * k;
    cur.tilt += (t.tilt - cur.tilt) * k; cur.fan += (t.fan - cur.fan) * k;
    cur.x = t.x; cur.y = t.y; cur.size = t.size; cur.hi = t.hi;
    const bob = reduce ? 0 : Math.sin(clock * 1.1) * 0.05;
    const s = (cur.size * K) / 3.7;
    rig.scale.setScalar(s);
    rig.position.set((cur.x - W / 2) * K, -(cur.y - H / 2) * K + bob * s, 0);
    tilt.rotation.x = cur.tilt;
    const spin = Math.PI / 4 + (window.scrollY || 0) * 0.0022 + (reduce ? 0 : Math.sin(clock * 0.5) * 0.12);
    stack.rotation.y = spin;
    let top = 0, shown = 0;
    plates.forEach((p, i) => {
      const u = p.userData, on = i < vis;
      u.s += ((on ? 1 : 0.001) - u.s) * k; u.out += ((i === cur.hi ? 1 : 0) - u.out) * k;
      p.scale.set(u.s, 1, u.s); p.visible = u.s > 0.02;
      const y = shown * cur.gap; if (on) { top = y; shown++; }
      p.position.set(u.out * 0.75, y, 0);
      p.rotation.y = i * cur.fan;
      p.material.emissive.setRGB(0.25 * u.out, 0.12 * u.out, 0.04 * u.out);
    });
    stack.position.y = -top / 2 - 0.35;
    marker.position.set(0, top + 0.12, 0); marker.rotation.y = -spin * 2;
    const a = clamp01(cur.cards);
    cards.visible = a > 0.02;
    [shop, assist].forEach((g, i) => {
      g.userData.f.material.opacity = a; g.userData.sh.material.opacity = 0.28 * a;
      g.position.y = g.userData.py + (1 - a) * 0.5 + (reduce ? 0 : Math.sin(clock * 0.9 + i * 1.7) * 0.035);
      g.scale.setScalar(0.85 + 0.15 * a);
    });
    marker.visible = a < 0.6;
    first = false;
  }

  function tick(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; clock += dt;
    update(dt); renderer.render(scene, camera);
    if (!reduce && !document.hidden) raf = requestAnimationFrame(tick);
  }
  const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  resize(); update(0.016); renderer.render(scene, camera);
  document.documentElement.classList.add("c3d-live");
  window.addEventListener("resize", () => { resize(); kick(); });
  window.addEventListener("scroll", kick, { passive: true });
  document.addEventListener("visibilitychange", kick);
  cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); document.documentElement.classList.remove("c3d-live"); cv.remove(); });
  kick();
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
