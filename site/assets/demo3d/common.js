// Shared plumbing for the three demo scenes: renderer, loop, pointer tilt, text textures.
import * as THREE from "../vendor/three.module.min.js";

export { THREE };
export const C = { sky: 0xf0eae1, light: 0xe2c09a, royal: 0x7b2d28, navy: 0x1d1a18, paper: 0xfcfaf6, green: 0x2f6b4a };
export const AR = /[؀-ۿ]/;

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOutBack = (t) => { const c = 1.9; t = clamp(t, 0, 1) - 1; return 1 + (c + 1) * t * t * t + c * t * t; };
export const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const easeOut = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

export function rrShape(w, h, r, tl, tr, br, bl) {
  // rounded rectangle centred on 0,0; per-corner radii optional
  tl = tl ?? r; tr = tr ?? r; br = br ?? r; bl = bl ?? r;
  const x = -w / 2, y = -h / 2, s = new THREE.Shape();
  s.moveTo(x + bl, y); s.lineTo(x + w - br, y); s.quadraticCurveTo(x + w, y, x + w, y + br);
  s.lineTo(x + w, y + h - tr); s.quadraticCurveTo(x + w, y + h, x + w - tr, y + h);
  s.lineTo(x + tl, y + h); s.quadraticCurveTo(x, y + h, x, y + h - tl);
  s.lineTo(x, y + bl); s.quadraticCurveTo(x, y, x + bl, y);
  return s;
}
export function slab(shape, depth, bevel = 0.015, curve = 6) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: curve });
  g.translate(0, 0, -depth / 2);
  return g;
}

export const fontHead = (px, ar) => `800 ${px}px "Archivo", ${ar ? '"Noto Kufi Arabic", ' : ""}"Manrope", sans-serif`;
export const fontBody = (px, ar) => `700 ${px}px "Manrope", ${ar ? '"Noto Sans Arabic", "Noto Kufi Arabic", ' : ""}"Archivo", sans-serif`;
let arabicLoaded = false;
export async function loadFonts(wantArabic) {
  if (!document.fonts || !document.fonts.load) return;
  const jobs = [document.fonts.load('800 32px "Archivo"', "Ab1$"), document.fonts.load('700 32px "Manrope"', "Ab1")];
  if (wantArabic && !arabicLoaded) {
    jobs.push(document.fonts.load('700 32px "Noto Sans Arabic"', "عر"), document.fonts.load('900 32px "Noto Kufi Arabic"', "عر"));
  }
  try { await Promise.race([Promise.all(jobs), new Promise((r) => setTimeout(r, 1500))]); } catch (e) { /* use fallbacks */ }
  if (wantArabic) arabicLoaded = true;
}
export const needsArabicLoad = (text) => AR.test(text || "") && !arabicLoaded;

export function wrapLines(ctx, text, maxW, maxLines) {
  const words = String(text || "").trim().split(/\s+/).filter(Boolean), lines = [];
  let cur = "", cut = false;
  const push = (l) => lines.push(l);
  for (let i = 0; i < words.length; i++) {
    let w = words[i];
    // split over-long single words by character
    while (ctx.measureText(w).width > maxW && w.length > 1) {
      let n = w.length - 1; while (n > 1 && ctx.measureText(w.slice(0, n)).width > maxW) n--;
      if (cur) { push(cur); cur = ""; }
      push(w.slice(0, n)); w = w.slice(n);
    }
    const t = cur ? cur + " " + w : w;
    if (ctx.measureText(t).width <= maxW) cur = t; else { push(cur); cur = w; }
  }
  if (cur) push(cur);
  if (lines.length > maxLines) { lines.length = maxLines; cut = true; }
  if (cut) {
    let l = lines[maxLines - 1];
    while (l.length > 1 && ctx.measureText(l + "…").width > maxW) l = l.slice(0, -1);
    lines[maxLines - 1] = l.replace(/\s+$/, "") + "…";
  }
  return lines;
}

export function canvasTex(w, h) {
  const cv = document.createElement("canvas"); cv.width = Math.max(2, Math.round(w)); cv.height = Math.max(2, Math.round(h));
  const g = cv.getContext("2d");
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
  return { cv, g, tex };
}

export function blobShadow(w, h, alpha = 0.3) {
  const { g, tex } = canvasTex(128, 128);
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, `rgba(29,26,24,${alpha})`); gr.addColorStop(1, "rgba(29,26,24,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); tex.needsUpdate = true;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = -1;
  return m;
}

export const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.05, ...o });

/**
 * createBase: renderer + scene + loop. Throws if WebGL is unavailable.
 * cfg: { fit(aspect, camera), yawLimit, pitchLimit, freeYaw }
 */
export function createBase(host, cfg) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  if (!renderer.getContext()) throw new Error("no webgl");
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const cv = renderer.domElement, cs = cv.style;
  cv.setAttribute("aria-hidden", "true");
  cs.position = "absolute"; cs.inset = "0"; cs.width = "100%"; cs.height = "100%"; cs.display = "block"; cs.touchAction = "pan-y";
  if (getComputedStyle(host).position === "static") host.style.position = "relative";
  host.style.touchAction = "pan-y"; host.style.cursor = "grab";
  host.appendChild(cv);

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1.8, 0.1, 60);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x9c8672, 1.25));
  const key = new THREE.DirectionalLight(0xffffff, 2.3); key.position.set(-3, 5, 4); scene.add(key);
  const fill = new THREE.DirectionalLight(0xf0d9bd, 1.5); fill.position.set(4, 1.5, 2.5); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 1.1); rim.position.set(1, 3, -5); scene.add(rim);
  const pivot = new THREE.Group(); scene.add(pivot);

  const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  const ctx = { THREE, renderer, scene, camera, pivot, host, reduced: !!mq.matches, ticks: [], anims: [], time: 0, dragDX: 0, disposed: false };
  const stage = host.closest(".demo-stage") || host.parentElement || host;
  ctx.stage = stage;

  // ---- animation helpers (snap to the end state under reduced motion) ----
  ctx.anim = (dur, fn, done) => {
    if (ctx.reduced || dur <= 0) { fn(1); if (done) done(); ctx.invalidate(); return null; }
    const a = { t: 0, dur, fn, done }; ctx.anims.push(a); ctx.invalidate(); return a;
  };
  ctx.cancel = (a) => { const i = a ? ctx.anims.indexOf(a) : -1; if (i >= 0) ctx.anims.splice(i, 1); };
  ctx.damp = (cur, target, k, dt) => (ctx.reduced ? target : cur + (target - cur) * (1 - Math.exp(-k * dt)));

  // ---- pointer: tilt on hover, drag to rotate, slow spring back ----
  const P = { tx: 0, ty: 0, dragging: false, lx: 0, ly: 0, yaw: 0, pitch: 0, dyaw: 0, dpitch: 0, hx: 0, hy: 0 };
  const yawLim = cfg.yawLimit ?? 1.0, pitLim = cfg.pitchLimit ?? 0.28;
  const onMove = (e) => {
    const r = host.getBoundingClientRect();
    if (P.dragging) {
      const dx = e.clientX - P.lx, dy = e.clientY - P.ly; P.lx = e.clientX; P.ly = e.clientY;
      if (cfg.freeYaw) ctx.dragDX += dx * 0.012; else P.dyaw = clamp(P.dyaw + dx * 0.012, -yawLim, yawLim);
      if (e.pointerType !== "touch") P.dpitch = clamp(P.dpitch + dy * 0.008, -pitLim, pitLim);
    } else if (e.pointerType !== "touch") {
      P.hx = clamp(((e.clientX - r.left) / Math.max(1, r.width)) * 2 - 1, -1, 1);
      P.hy = clamp(((e.clientY - r.top) / Math.max(1, r.height)) * 2 - 1, -1, 1);
    }
    ctx.invalidate();
  };
  const onDown = (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    P.dragging = true; P.lx = e.clientX; P.ly = e.clientY; host.style.cursor = "grabbing";
    try { host.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ }
  };
  const onUp = () => { P.dragging = false; host.style.cursor = "grab"; ctx.invalidate(); };
  const onLeave = () => { if (!P.dragging) { P.hx = 0; P.hy = 0; ctx.invalidate(); } };
  host.addEventListener("pointermove", onMove); host.addEventListener("pointerdown", onDown);
  host.addEventListener("pointerup", onUp); host.addEventListener("pointercancel", onUp); host.addEventListener("pointerleave", onLeave);

  function applyPointer(dt) {
    // release: drag offsets spring back slowly
    if (!P.dragging) { P.dyaw = ctx.damp(P.dyaw, 0, 1.1, dt); P.dpitch = ctx.damp(P.dpitch, 0, 1.1, dt); }
    const ty = P.hx * 0.2 + P.dyaw, tx = P.hy * 0.1 + P.dpitch;
    P.yaw = ctx.damp(P.yaw, ty, P.dragging ? 14 : 4, dt); P.pitch = ctx.damp(P.pitch, tx, P.dragging ? 14 : 4, dt);
    pivot.rotation.set(P.pitch, cfg.freeYaw ? P.hx * 0.2 : P.yaw, 0);
    if (cfg.freeYaw) pivot.rotation.x = P.pitch;
  }

  // ---- sizing, visibility, loop ----
  let W = 0, H = 0, raf = 0, visible = true, last = 0, queued = false;
  const resize = () => {
    const r = host.getBoundingClientRect(), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w === W && h === H) return;
    W = w; H = h;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; cfg.fit(camera.aspect, camera, w, h); camera.updateProjectionMatrix();
    if (ctx.onResize) ctx.onResize(w, h);
    ctx.invalidate();
  };
  const ro = new ResizeObserver(resize); ro.observe(host);
  const io = new IntersectionObserver((es) => { visible = es[es.length - 1].isIntersecting; sync(); }, { threshold: 0 });
  io.observe(host);
  const onVis = () => sync();
  document.addEventListener("visibilitychange", onVis);

  function frame(now) {
    raf = 0; queued = false;
    if (ctx.disposed) return;
    if (!host.isConnected) { ctx.dispose(); return; }
    const dt = clamp((now - last) / 1000 || 0.016, 0.001, 0.05); last = now;
    if (!ctx.reduced) ctx.time += dt;
    for (let i = ctx.anims.length - 1; i >= 0; i--) {
      const a = ctx.anims[i]; a.t += dt; const p = clamp(a.t / a.dur, 0, 1); a.fn(p);
      if (p >= 1) { ctx.anims.splice(i, 1); if (a.done) a.done(); }
    }
    applyPointer(ctx.reduced ? 1 : dt);
    for (const t of ctx.ticks) t(ctx.reduced ? 1 : dt, ctx.time);
    if (W > 0 && H > 0) renderer.render(scene, camera);
    // keep looping only when animating; one frame per event otherwise
    if (!ctx.reduced && visible && !document.hidden) raf = requestAnimationFrame(frame);
  }
  function sync() {
    if (ctx.disposed) return;
    if (visible && !document.hidden) { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }
    else if (raf) { cancelAnimationFrame(raf); raf = 0; }
  }
  ctx.invalidate = () => {
    if (ctx.disposed) return;
    if (!host.isConnected) { ctx.dispose(); return; }
    if (ctx.reduced && !queued && visible && !document.hidden) { queued = true; last = performance.now() - 16; raf = requestAnimationFrame(frame); }
  };
  const onMq = () => { ctx.reduced = !!mq.matches; if (raf) { cancelAnimationFrame(raf); raf = 0; } sync(); ctx.invalidate(); };
  if (mq.addEventListener) mq.addEventListener("change", onMq);
  const onLost = (e) => { e.preventDefault(); if (raf) { cancelAnimationFrame(raf); raf = 0; } };
  const onRestored = () => { sync(); ctx.invalidate(); };
  cv.addEventListener("webglcontextlost", onLost); cv.addEventListener("webglcontextrestored", onRestored);

  // ---- events from the demo stage ----
  let handler = null;
  ctx.onEvent = (fn) => {
    handler = fn;
    stage.addEventListener("bl3d", listener);
  };
  const listener = (e) => {
    if (ctx.disposed) return;
    if (!host.isConnected) { ctx.dispose(); return; }
    try { handler && handler(e.detail || {}); } catch (err) { /* keep scene alive */ }
    ctx.invalidate();
  };

  ctx.start = () => { resize(); sync(); ctx.invalidate(); };
  ctx.dispose = () => {
    if (ctx.disposed) return; ctx.disposed = true;
    if (raf) cancelAnimationFrame(raf); raf = 0;
    ro.disconnect(); io.disconnect();
    document.removeEventListener("visibilitychange", onVis);
    if (mq.removeEventListener) mq.removeEventListener("change", onMq);
    stage.removeEventListener("bl3d", listener);
    host.removeEventListener("pointermove", onMove); host.removeEventListener("pointerdown", onDown);
    host.removeEventListener("pointerup", onUp); host.removeEventListener("pointercancel", onUp); host.removeEventListener("pointerleave", onLeave);
    cv.removeEventListener("webglcontextlost", onLost); cv.removeEventListener("webglcontextrestored", onRestored);
    ctx.ticks.length = 0; ctx.anims.length = 0;
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      const ms = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
      for (const m of ms) { for (const k in m) { const v = m[k]; if (v && v.isTexture) v.dispose(); } m.dispose(); }
    });
    scene.clear();
    renderer.dispose();
    try { renderer.forceContextLoss(); } catch (e) { /* ignore */ }
    if (cv.parentNode) cv.parentNode.removeChild(cv);
    host.style.cursor = "";
  };
  ctx.pointer = P;
  ctx.disposeObject = (o) => {
    o.traverse((c) => {
      if (c.geometry) c.geometry.dispose();
      const ms = c.material ? (Array.isArray(c.material) ? c.material : [c.material]) : [];
      for (const m of ms) { for (const k in m) { const v = m[k]; if (v && v.isTexture) v.dispose(); } m.dispose(); }
    });
    if (o.parent) o.parent.remove(o);
  };
  return ctx;
}
