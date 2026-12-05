import * as THREE from "../vendor/three.module.min.js";
import { createLaptop, readPage } from "./laptop.js";

const el = document.querySelector("[data-hero3d]");
const BASE_YAW = -0.3, BASE_PITCH = 0;
let started = false;

function start() {
  if (started || !el) return;
  started = true;
  const mq = (q) => !!(window.matchMedia && matchMedia(q).matches);
  const reduce = mq("(prefers-reduced-motion: reduce)");
  let renderer, laptop;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, premultipliedAlpha: true });
    if (!renderer.getContext()) throw new Error("no webgl");
  } catch (e) { return; }
  try {
    laptop = createLaptop(THREE, { rtl: (document.documentElement.getAttribute("dir") || "").toLowerCase() === "rtl", data: readPage(), anisotropy: Math.min(8, renderer.capabilities.getMaxAnisotropy()) });
  } catch (e) { renderer.dispose(); return; }

  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cv = renderer.domElement, cs = cv.style;
  cv.setAttribute("aria-hidden", "true"); cv.className = "hero3d-canvas";
  cs.position = "absolute"; cs.inset = "0"; cs.width = "100%"; cs.height = "100%"; cs.display = "block"; cs.touchAction = "pan-y"; cs.cursor = "grab";
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.appendChild(cv);

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);
  scene.add(new THREE.HemisphereLight(0xd5dbe6, 0x3a4458, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.6); key.position.set(-3, 6, 5); scene.add(key);
  const fill = new THREE.DirectionalLight(0xffffff, 0.9); fill.position.set(5, 2, 3); scene.add(fill);
  const rim = new THREE.DirectionalLight(0x3d97ff, 1.9); rim.position.set(3, 3, -5); scene.add(rim); // brand-blue rim light
  const rim2 = new THREE.DirectionalLight(0x8cc8ff, 1.0); rim2.position.set(-4, 1, -3); scene.add(rim2);

  const holder = new THREE.Group(); laptop.group.position.set(0, 0.02, 0); holder.add(laptop.group); scene.add(holder);
  // soft contact shadow (alpha only)
  const sc = document.createElement("canvas"); sc.width = sc.height = 128;
  const sx = sc.getContext("2d"), gr = sx.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, "rgba(11,31,58,0.42)"); gr.addColorStop(1, "rgba(11,31,58,0)");
  sx.fillStyle = gr; sx.fillRect(0, 0, 128, 128);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 2.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.03; scene.add(shadow);

  const CY = 0.95;
  let Wd = 0, Ht = 0;
  function resize() {
    const r = el.getBoundingClientRect(), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w === Wd && h === Ht) return;
    Wd = w; Ht = h;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const half = Math.min(camera.fov / 2, Math.atan(Math.tan(camera.fov * Math.PI / 360) * camera.aspect) * 180 / Math.PI) * Math.PI / 180;
    const dist = 2.2 / Math.sin(half);
    camera.position.set(0, CY + dist * 0.2, dist); camera.lookAt(0, CY - 0.05, 0);
    camera.updateProjectionMatrix();
    frame();
  }

  let oYaw = 0, oPitch = 0, tYaw = 0, tPitch = 0, hYaw = 0, hPitch = 0, dragging = false, lx = 0, ly = 0, sx0 = 0, sy0 = 0, moved = false, orbit = false, pid = -1;
  let clock = 0, openT = -1, over = false, frozen = false, running = false, raf = 0, last = 0, visible = true, onDemand = 0, posed = null;
  const ease = (x) => x * x * (3 - 2 * x);
  const clamp = (v, a) => Math.max(-a, Math.min(a, v));
  const render = () => renderer.render(scene, camera);
  function place() {
    const sway = reduce || posed ? 0 : Math.sin(clock * 0.4) * 0.07, bob = reduce || posed ? 0 : Math.sin(clock * 0.9) * 0.03;
    holder.rotation.y = BASE_YAW + (posed ? posed.y : sway + oYaw + hYaw);
    holder.rotation.x = BASE_PITCH + (posed ? posed.p : oPitch + hPitch);
    holder.position.y = bob; shadow.scale.setScalar(1 - bob * 1.2);
  }
  function step(dt) {
    clock += dt;
    if (!posed) {
      if (reduce) laptop.setOpen(1);
      else { if (openT < 0) openT = clock; const t = (clock - openT) / 1.2; laptop.setOpen(ease(Math.max(0, Math.min(1, t)))); }
      if (!dragging) { oYaw += (0 - oYaw) * Math.min(1, dt * 0.9); oPitch += (0 - oPitch) * Math.min(1, dt * 0.9); }
      hYaw += (tYaw - hYaw) * Math.min(1, dt * 4); hPitch += (tPitch - hPitch) * Math.min(1, dt * 4);
    }
    place(); laptop.update(dt);
  }
  function tick(now) {
    raf = 0; if (!running) return;
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
    step(dt); render(); raf = requestAnimationFrame(tick);
  }
  function play() { if (running || reduce) return; running = true; last = performance.now(); raf = requestAnimationFrame(tick); }
  function pause() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  // on-demand single frame (reduced motion, frozen test pose): redraw the screen / keys and render once
  function frame() {
    if (running || onDemand) return;
    onDemand = requestAnimationFrame(() => {
      onDemand = 0; if (!posed) { /* settle hover/orbit */ }
      const more = laptop.update(0.016); place(); render();
      if (more && laptop.update && !running) frame();
    });
  }
  const sync = () => (visible && !document.hidden && !frozen ? play() : pause());

  // ---- pointer picking on the screen ----
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function pick(e) {
    if (laptop.getOpen() < 0.85) return null;
    const r = cv.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    camera.updateMatrixWorld(); holder.updateMatrixWorld(true);
    ray.setFromCamera(ndc, camera);
    const h = ray.intersectObject(laptop.screen, false)[0];
    if (!h || !h.uv) return null;
    return laptop.hit(h.uv.x * laptop.W, (1 - h.uv.y) * laptop.H);
  }
  function hover(e) {
    const reg = pick(e);
    laptop.setHover(reg);
    cs.cursor = reg ? "pointer" : dragging && orbit ? "grabbing" : "grab";
    frame();
    return reg;
  }

  cv.addEventListener("pointerdown", (e) => {
    dragging = true; moved = false; orbit = false; pid = e.pointerId; lx = sx0 = e.clientX; ly = sy0 = e.clientY;
    if (e.pointerType !== "mouse") hover(e);
  });
  cv.addEventListener("pointermove", (e) => {
    if (dragging && e.pointerId === pid) {
      const dx = e.clientX - sx0, dy = e.clientY - sy0;
      if (!orbit && Math.abs(dx) > 6 && (e.pointerType === "mouse" || Math.abs(dx) > Math.abs(dy))) { orbit = true; moved = true; try { cv.setPointerCapture(pid); } catch (_) {} laptop.setHover(null); }
      if (orbit) {
        oYaw = clamp(oYaw + (e.clientX - lx) * 0.009, 1.05); oPitch = clamp(oPitch + (e.clientY - ly) * 0.004, 0.18);
        lx = e.clientX; ly = e.clientY; cs.cursor = "grabbing"; frame(); return;
      }
      if (Math.abs(dy) > 8) moved = true;
    }
    if (e.pointerType === "mouse" && !orbit) {
      const r = cv.getBoundingClientRect();
      tYaw = clamp(((e.clientX - r.left) / r.width - 0.5) * 0.22, 0.12); tPitch = clamp(((e.clientY - r.top) / r.height - 0.5) * 0.1, 0.05);
      hover(e);
    }
  });
  const end = (e, cancel) => {
    const wasOrbit = orbit, wasMoved = moved; dragging = false; orbit = false; pid = -1;
    try { cv.releasePointerCapture(e.pointerId); } catch (_) {}
    if (cancel || wasOrbit || wasMoved) { if (e.pointerType !== "mouse") laptop.setHover(null); frame(); return; }
    const reg = pick(e);
    if (e.pointerType !== "mouse") { laptop.setHover(null); frame(); }
    if (reg && reg.href && reg.href !== "#") location.href = reg.href;
  };
  cv.addEventListener("pointerup", (e) => end(e, false));
  cv.addEventListener("pointercancel", (e) => end(e, true));
  cv.addEventListener("pointerenter", () => { over = true; });
  cv.addEventListener("pointerleave", () => { over = false; tYaw = tPitch = 0; if (!dragging) { laptop.setHover(null); cs.cursor = "grab"; } frame(); });
  // real key presses depress the matching 3D key (never prevented, ignored while typing in a field)
  document.addEventListener("keydown", (e) => {
    if (!over || e.repeat) return;
    const t = e.target, tn = t && t.tagName;
    if (tn === "INPUT" || tn === "TEXTAREA" || tn === "SELECT" || (t && t.isContentEditable)) return;
    if (laptop.press(e.code)) frame();
  });

  if (!reduce) {
    document.addEventListener("visibilitychange", sync);
    new IntersectionObserver((en) => { visible = en[en.length - 1].isIntersecting; sync(); }).observe(el);
  }
  if (window.ResizeObserver) new ResizeObserver(resize).observe(el); else addEventListener("resize", resize);
  cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); pause(); el.classList.remove("is-live"); });

  // static pose hook (posters/tests): pose(yaw, pitch, open) offsets from the default view; freezes animation and renders one frame
  el._hero3d = { pose(y, p, o) { frozen = true; pause(); posed = { y: y || 0, p: p || 0 }; laptop.setOpen(o == null ? 1 : o); Wd = 0; resize(); place(); laptop.update(0.016); render(); } };

  resize();
  laptop.setOpen(reduce ? 1 : 0); place(); laptop.update(0.016); render();
  el.classList.add("is-live");
  if (!reduce) sync();
}

// the screen is painted on a canvas, so load the site's own faces first (Archivo, Manrope, JetBrains Mono, Noto Kufi for Arabic)
function fonts() {
  if (!document.fonts || !document.fonts.load) return Promise.resolve();
  const rtl = (document.documentElement.getAttribute("dir") || "").toLowerCase() === "rtl";
  const loads = [document.fonts.load('900 40px "Archivo"', "BrandsLoad 0123"), document.fonts.load('400 20px "Manrope"', "Brandsload 0123"), document.fonts.load('700 20px "JetBrains Mono"', "$80 3d 0123")];
  if (rtl) loads.push(document.fonts.load('900 40px "Noto Kufi Arabic"', "فنتش ستوديو"));
  return Promise.race([Promise.all(loads.map((p) => p.catch(() => 0))), new Promise((r) => setTimeout(r, 1800))]);
}
function go() { fonts().then(start); }
if (el) {
  if (typeof IntersectionObserver === "undefined") go();
  else {
    const io = new IntersectionObserver((en) => { if (en.some((e) => e.isIntersecting)) { io.disconnect(); go(); } });
    io.observe(el);
  }
}
