import * as THREE from "../vendor/three.module.min.js";
const V = new URL(import.meta.url).search; // cache-busting version from the page
const { createLaptop, readPage } = await import("./laptop.js" + V);

const el = document.querySelector("[data-hero3d]");
const BASE_YAW = -0.3, BASE_PITCH = 0, CY = 0.95;
let started = false;

function start() {
  if (started || !el) return;
  started = true;
  const mq = (q) => !!(window.matchMedia && matchMedia(q).matches);
  const reduce = mq("(prefers-reduced-motion: reduce)");
  const phone = mq("(max-width:900px)");
  const low = phone || (navigator.hardwareConcurrency || 8) <= 4 || (navigator.deviceMemory || 8) <= 4 || /[?&]low\b/.test(location.search);
  const data = readPage();
  if (!data) return; // no hero copy / service cards on this page: keep the static poster
  let renderer, laptop;
  try {
    renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: "high-performance" });
    if (!renderer.getContext()) throw new Error("no webgl");
  } catch (e) { return; }
  try {
    laptop = createLaptop(THREE, { rtl: (document.documentElement.getAttribute("dir") || "").toLowerCase() === "rtl", data, low, anisotropy: renderer.capabilities.getMaxAnisotropy() });
  } catch (e) { renderer.dispose(); return; }

  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  if (!low) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }
  const cv = renderer.domElement, cs = cv.style;
  cv.setAttribute("aria-hidden", "true"); cv.className = "hero3d-canvas";
  cs.position = "absolute"; cs.inset = "0"; cs.width = "100%"; cs.height = "100%"; cs.display = "block"; cs.touchAction = "pan-y"; cs.cursor = "grab";
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  el.appendChild(cv);

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, 0.1, 60);

  // procedural studio environment (emissive softboxes and strips) -> PMREM, used for all reflections
  (function env() {
    const pm = new THREE.PMREMGenerator(renderer), s = new THREE.Scene(), disp = [];
    const room = new THREE.Mesh(new THREE.BoxGeometry(40, 24, 40), new THREE.MeshBasicMaterial({ color: 0x15171b, side: THREE.BackSide })); room.position.y = 8; s.add(room); disp.push(room);
    const box = (w, h, col, k, x, y, z) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 1, 0); s.add(m); disp.push(m);
    };
    box(12, 8, 0xffffff, 5, 0, 12, 2);        // top softbox
    box(2.5, 14, 0xffffff, 6, -10, 5, 3);     // left strip
    box(2.5, 14, 0xffffff, 3.5, 10, 5, 2);    // right strip
    box(14, 2, 0xe4eeff, 2.4, 0, 3, -12);     // cool back strip (rim)
    box(10, 5, 0xffffff, 1.3, 0, 1.5, 12);    // soft front fill
    box(10, 3, 0xffffff, 0.6, 0, -2, -8);     // low kicker
    scene.environment = pm.fromScene(s, 0.03).texture; scene.environmentIntensity = 1;
    disp.forEach((m) => { m.geometry.dispose(); m.material.dispose(); }); pm.dispose();
  })();

  // lights: one shadow-casting key for the ground, a soft blue rim
  const key = new THREE.DirectionalLight(0xffffff, 0.9); key.position.set(-0.6, 8, 1.2); scene.add(key);
  if (!low) {
    key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0006; key.shadow.radius = 5;
    Object.assign(key.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 16 });
  }
  const rim = new THREE.DirectionalLight(0x6fb2ff, 0.7); rim.position.set(4, 1, -5); scene.add(rim);

  const holder = new THREE.Group(); laptop.group.position.set(0, 0.02, 0.26); holder.add(laptop.group); scene.add(holder);

  // ground: shadow catcher + baked soft contact shadow that reacts to the float height
  const GY = -0.03;
  if (!low) {
    const catcher = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.ShadowMaterial({ opacity: 0.14 }));
    catcher.rotation.x = -Math.PI / 2; catcher.position.y = GY; catcher.receiveShadow = true; scene.add(catcher);
  }
  const sc = document.createElement("canvas"); sc.width = 256; sc.height = 192;
  const sx = sc.getContext("2d"); sx.shadowColor = "rgba(8,20,40,0.9)"; sx.shadowBlur = 38; sx.shadowOffsetX = 2000; sx.fillStyle = "#000"; sx.beginPath(); sx.roundRect ? sx.roundRect(-2000 + 50, 56, 156, 80, 22) : sx.rect(-2000 + 50, 56, 156, 80); sx.fill();
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.45), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false, opacity: 0.7 }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = GY + 0.002; scene.add(shadow);

  let Wd = 0, Ht = 0;
  const pts = []; for (const x of [-1.6, 1.6]) { for (const z of [-0.82, 1.34]) { pts.push(new THREE.Vector3(x, 0, z), new THREE.Vector3(x, 0.12, z)); } pts.push(new THREE.Vector3(x, 2.12, -1.34), new THREE.Vector3(x, 0.15, -0.78)); }
  const tmp = new THREE.Vector3(), mat = new THREE.Matrix4();
  function extent(yaw, dist) { // NDC x/y extents of the open laptop at this yaw
    camera.position.set(0, CY + dist * 0.2, dist); camera.lookAt(0, CY - 0.05, 0); camera.updateMatrixWorld();
    mat.makeRotationY(yaw); const e = { x0: 9, x1: -9, y0: 9, y1: -9 };
    pts.forEach((p) => { tmp.copy(p).applyMatrix4(mat).project(camera); e.x0 = Math.min(e.x0, tmp.x); e.x1 = Math.max(e.x1, tmp.x); e.y0 = Math.min(e.y0, tmp.y); e.y1 = Math.max(e.y1, tmp.y); });
    return e;
  }
  function resize() {
    const r = el.getBoundingClientRect(), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
    if (w === Wd && h === Ht) return;
    Wd = w; Ht = h;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phone ? 1.5 : low ? 1.25 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.clearViewOffset(); camera.updateProjectionMatrix();
    // fit: the open laptop fills ~90% of the canvas width (and fits the height); stays inside at +-30 degrees of yaw
    let lo = 4, hi = 40, d = 12;
    for (let i = 0; i < 24; i++) {
      d = (lo + hi) / 2; const e = extent(BASE_YAW, d);
      if ((e.x1 - e.x0) / 2 > 0.9 || (e.y1 - e.y0) / 2 > 0.92) lo = d; else hi = d;
    }
    d = hi;
    const c = extent(BASE_YAW, d), cx = (c.x0 + c.x1) / 2, cy = (c.y0 + c.y1) / 2;
    for (let i = 0; i < 30; i++) {
      let ok = true;
      for (const dy of [-0.52, 0.52]) { const e = extent(BASE_YAW + dy, d); if (Math.max(Math.abs(e.x0 - cx), Math.abs(e.x1 - cx)) > 0.995) ok = false; }
      if (ok) break; d *= 1.01;
    }
    extent(BASE_YAW, d);
    camera.setViewOffset(w, h, cx * w / 2, -cy * h / 2, w, h); // centre the framing in the canvas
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
    holder.position.y = bob; shadow.scale.setScalar(1 - bob * 1.4); shadow.material.opacity = 0.7 - bob * 3;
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
  // Quality guard: measure real frame times on the visitor's device and step down if it struggles.
  // Level 0 = full, 1 = pixel ratio 1 and no shadows, 2 = stop the loop (still interactive on demand).
  let qLevel = 0, qFrames = 0, qAcc = 0, qSince = 0, fpsEl = null, fpsAcc = 0, fpsN = 0, fpsT = 0;
  if (/[?&]fps\b/.test(location.search)) {
    fpsEl = document.createElement("div");
    fpsEl.style.cssText = "position:fixed;left:8px;top:8px;z-index:999;font:700 12px/1.3 monospace;background:#0B1F3A;color:#8CC8FF;padding:6px 8px;border-radius:6px;pointer-events:none";
    document.body.appendChild(fpsEl);
  }
  function degrade() {
    qLevel++; qFrames = 0; qAcc = 0; qSince = 0;
    if (qLevel === 1) {
      renderer.shadowMap.enabled = false;
      scene.traverse((o) => { if (o.castShadow) o.castShadow = false; if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.needsUpdate = true; }); } });
      renderer.setPixelRatio(1); renderer.setSize(Wd, Ht, false);
    } else if (qLevel === 2) { pause(); frame(); }
  }
  function tick(now) {
    raf = 0; if (!running) return;
    const raw = now - last, dt = Math.min(0.05, raw / 1000 || 0.016); last = now;
    step(dt); render();
    qSince += raw;
    if (qSince > 1500 && qLevel < 2) { // after a warm-up, average the next 90 frames
      qFrames++; qAcc += raw;
      if (qFrames >= 90) { if (qAcc / qFrames > 34) degrade(); else { qFrames = 0; qAcc = 0; qSince = -1e9; } }
    }
    if (fpsEl) { fpsAcc += raw; fpsN++; if (now - fpsT > 500) { fpsEl.textContent = Math.round(1000 / (fpsAcc / fpsN)) + " fps | quality " + qLevel + (low ? " (low path)" : ""); fpsAcc = 0; fpsN = 0; fpsT = now; } }
    if (running) raf = requestAnimationFrame(tick);
  }
  function play() { if (running || reduce) return; running = true; last = performance.now(); raf = requestAnimationFrame(tick); }
  function pause() { running = false; if (raf) cancelAnimationFrame(raf); raf = 0; }
  // on-demand single frame (reduced motion, frozen test pose): redraw the screen / keys and render once
  function frame() {
    if (running || onDemand) return;
    onDemand = requestAnimationFrame(() => {
      onDemand = 0;
      const more = laptop.update(0.016); place(); render();
      if (more && !running) frame();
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
    laptop.setHover(reg); if (e.pointerType === "mouse") laptop.setSheen(ndc.x);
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
  el._hero3d = {
    low,
    screenPoint(px, py) { camera.updateMatrixWorld(); holder.updateMatrixWorld(true); const v = new THREE.Vector3((px / laptop.W - 0.5) * 3.04, (0.5 - py / laptop.H) * 1.9, 0); laptop.screen.localToWorld(v); v.project(camera); const r = cv.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; },
    pose(y, p, o) { frozen = true; pause(); posed = { y: y || 0, p: p || 0 }; laptop.setOpen(o == null ? 1 : o); Wd = 0; resize(); place(); laptop.update(0.016); render(); },
    bench(n) { const t0 = performance.now(); for (let i = 0; i < n; i++) { clock += 0.016; place(); laptop.update(0.016); render(); } const gl = renderer.getContext(), px = new Uint8Array(4); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return (performance.now() - t0) / n; },
  };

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
