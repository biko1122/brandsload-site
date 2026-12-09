// "chat" scene: a 3D phone with a glass screen; chat bubbles are rounded 3D slabs.
const { THREE, C, AR, clamp, createBase, rrShape, slab, loadFonts, needsArabicLoad, wrapLines, canvasTex, mat, easeOutBack, fontBody } = await import("./common.js" + new URL(import.meta.url).search);

const S = 240; // texture pixels per world unit
const SW = 2.2, SH = 3.8, SCR_W = 2.0, TOP = SH / 2;
let AREA_BOTTOM = 0.08; const AREA_TOP = 1.3, GAP = 0.07, MAX_VISIBLE = 4;

function fit(aspect, cam) {
  let hv = 2.0; if (aspect * hv < 2.6) hv = 2.6 / aspect;
  const cy = 1.98 - hv / 2, d = hv / 2 / Math.tan((cam.fov * Math.PI) / 360);
  cam.position.set(0, cy, d); cam.lookAt(0, cy, 0);
}

export async function build(host, opts) {
  let ctx;
  try { ctx = createBase(host, { fit, yawLimit: 0.9 }); } catch (e) { return null; }
  try {
    await loadFonts(document.documentElement.dir === "rtl");
    if (ctx.disposed) return ctx;
    const { pivot } = ctx, phone = new THREE.Group(); pivot.add(phone);
    const accent = new THREE.Color(C.royal), accentTarget = new THREE.Color(C.royal);

    // body, rim, screen, glass
    phone.add(new THREE.Mesh(slab(rrShape(SW, SH, 0.34), 0.16, 0.02), mat(C.navy, { roughness: 0.4 })));
    const rimMat = mat(C.royal, { roughness: 0.35, emissive: C.royal, emissiveIntensity: 0.3 });
    const rimShape = rrShape(SW - 0.04, SH - 0.04, 0.32);
    rimShape.holes.push(new THREE.Path(rrShape(SCR_W + 0.04, SH - 0.2, 0.22).getPoints(10)));
    const rim = new THREE.Mesh(slab(rimShape, 0.03, 0), rimMat); rim.position.z = 0.1; phone.add(rim);
    const screen = new THREE.Mesh(new THREE.ShapeGeometry(rrShape(SCR_W, SH - 0.2 - 0.04, 0.2), 10), new THREE.MeshStandardMaterial({ color: C.sky, roughness: 0.3 }));
    screen.position.z = 0.118; phone.add(screen);
    const hdrMat = mat(C.royal, { roughness: 0.4, emissive: C.royal, emissiveIntensity: 0.15 });
    const hdr = new THREE.Mesh(slab(rrShape(SCR_W, 0.46, 0.02, 0.2, 0.2, 0.02, 0.02), 0.05, 0.008), hdrMat);
    hdr.position.set(0, TOP - 0.1 - 0.23 - 0.02, 0.15); phone.add(hdr);
    const hy = hdr.position.y;
    const av = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 20), mat(C.light, { roughness: 0.4 }));
    av.rotation.x = Math.PI / 2; av.position.set(-0.72, hy - 0.04, 0.2); phone.add(av);
    const barM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
    [[0.62, 0.07, 0.05], [0.38, 0.055, -0.07]].forEach(([w, h, dy]) => {
      const b = new THREE.Mesh(slab(rrShape(w, h, h / 2), 0.03, 0.005), barM); b.position.set(-0.5 + w / 2, hy + dy - 0.03, 0.2); phone.add(b);
    });
    const notch = new THREE.Mesh(slab(rrShape(0.34, 0.07, 0.035), 0.03, 0.004), mat(C.navy)); notch.position.set(0, TOP - 0.1 - 0.05, 0.2); phone.add(notch);
    // header ripple dots (livelier while the assistant is typing)
    const rip = [0, 1, 2].map((i) => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), mat(0xffffff, { roughness: 0.4 })); d.position.set(0.66 + i * 0.1, hy - 0.04, 0.2); phone.add(d); return d; });
    // glass sheen
    const gl = canvasTex(128, 256); const gr = gl.g.createLinearGradient(0, 0, 128, 256);
    gr.addColorStop(0, "rgba(255,255,255,0.0)"); gr.addColorStop(0.3, "rgba(255,255,255,0.22)"); gr.addColorStop(0.42, "rgba(255,255,255,0.0)");
    gr.addColorStop(0.55, "rgba(255,255,255,0.10)"); gr.addColorStop(0.62, "rgba(255,255,255,0)");
    gl.g.fillStyle = gr; gl.g.fillRect(0, 0, 128, 256); gl.tex.needsUpdate = true;
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(SCR_W, SH - 0.24), new THREE.MeshBasicMaterial({ map: gl.tex, transparent: true, depthWrite: false }));
    glass.position.z = 0.215; glass.renderOrder = 5; phone.add(glass);
    // side buttons
    [[0.35, 0.5], [-0.1, 0.3]].forEach(([y, h]) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, h, 0.06), mat(C.navy)); b.position.set(SW / 2 + 0.005, y, 0); phone.add(b);
    });

    // ---- bubbles ----
    const scratch = document.createElement("canvas").getContext("2d");
    const bubbleMats = { user: mat(C.royal, { roughness: 0.45 }), bot: mat(0xffffff, { roughness: 0.5 }) };
    const dotMat = mat(C.royal, { roughness: 0.4 });
    const entries = [];
    const stack = new THREE.Group(); stack.position.z = 0.118; phone.add(stack);

    function makeText(text, side) {
      const ar = AR.test(text), fpx = 28, lh = 37, padX = 20, padY = 14, maxTextW = 1.5 * S - 2 * padX;
      scratch.font = fontBody(fpx, ar); scratch.direction = ar ? "rtl" : "ltr";
      const lines = wrapLines(scratch, text, maxTextW, 3);
      let tw = 0; for (const l of lines) tw = Math.max(tw, scratch.measureText(l).width);
      tw = Math.ceil(tw) + 2;
      const th = lines.length * lh, bw = Math.max(tw + 2 * padX, 74) / S, bh = (th + 2 * padY - 6) / S;
      const t = canvasTex(tw, th);
      t.g.font = fontBody(fpx, ar); t.g.direction = ar ? "rtl" : "ltr"; t.g.textAlign = ar ? "right" : "left"; t.g.textBaseline = "middle";
      t.g.fillStyle = side === "user" ? "#ffffff" : "#1D1A18";
      lines.forEach((l, i) => t.g.fillText(l, ar ? tw : 0, i * lh + lh / 2 + 1));
      t.tex.needsUpdate = true;
      return { t, bw, bh, tw, th };
    }
    function addEntry(kind, text, side, fromY) {
      const g = new THREE.Group(); let w, h;
      if (kind === "typing") {
        w = 0.72; h = 0.3;
        g.add(new THREE.Mesh(slab(rrShape(w, h, 0.15, 0.15, 0.15, 0.15, 0.03), 0.05, 0.012), bubbleMats.bot));
      } else {
        const m = makeText(text, side); w = m.bw; h = m.bh;
        const r = Math.min(0.16, h / 2);
        const body = new THREE.Mesh(slab(side === "user" ? rrShape(w, h, r, r, r, 0.03, r) : rrShape(w, h, r, r, r, r, 0.03), 0.05, 0.012), bubbleMats[side]);
        g.add(body);
        const tp = new THREE.Mesh(new THREE.PlaneGeometry(m.tw / S, m.th / S), new THREE.MeshBasicMaterial({ map: m.t.tex, transparent: true, toneMapped: false, depthWrite: false }));
        tp.position.set(AR.test(text) ? (w / 2 - 20 / S - m.tw / S / 2) : (-w / 2 + 20 / S + m.tw / S / 2), 0, 0.05 + 0.014); tp.renderOrder = 3; g.add(tp);
      }
      const e = { kind, side, g, w, h, leaving: false, born: 0, dots: null };
      if (kind === "typing") {
        e.dots = [-0.2, 0, 0.2].map((x) => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), dotMat); d.position.set(x, 0, 0.07); g.add(d); return d; });
      }
      const half = SCR_W / 2 - 0.12;
      e.x = side === "user" ? half - w / 2 : -half + w / 2;
      g.position.set(e.x, fromY ?? AREA_BOTTOM, 0.03);
      g.scale.setScalar(0.01); e.y = g.position.y; e.ty = e.y;
      stack.add(g); entries.push(e);
      ctx.anim(0.45, (p) => { g.scale.setScalar(Math.max(0.01, easeOutBack(p))); g.rotation.z = (side === "user" ? -1 : 1) * (1 - p) * 0.07; });
      relayout(); return e;
    }
    function removeEntry(e, animate) {
      const i = entries.indexOf(e); if (i < 0) return; entries.splice(i, 1);
      const kill = () => ctx.disposeObject(e.g);
      if (animate) ctx.anim(0.3, (p) => { e.g.scale.setScalar(Math.max(0.001, 1 - p)); e.g.position.y = e.y + p * 0.15; }, kill); else kill();
    }
    function relayout() {
      // drop oldest while more than 4 or over the available height
      const live = () => entries.filter((e) => !e.leaving);
      for (;;) {
        const l = live(); let tot = 0; l.forEach((e) => (tot += e.h + GAP));
        if (l.length > MAX_VISIBLE || (tot - GAP > AREA_TOP - AREA_BOTTOM && l.length > 1)) { const o = l[0]; o.leaving = true; removeEntry(o, true); } else break;
      }
      let cur = AREA_BOTTOM;
      const l = live(); for (let i = l.length - 1; i >= 0; i--) { l[i].ty = cur + l[i].h / 2; cur += l[i].h + GAP; }
    }
    const typing = () => entries.find((e) => e.kind === "typing" && !e.leaving);

    ctx.ticks.push((dt, t) => {
      for (const e of entries) {
        if (e.leaving) continue;
        e.y = ctx.damp(e.y, e.ty, 9, dt); e.g.position.y = e.y;
        if (e.dots && !ctx.reduced) e.dots.forEach((d, i) => { d.position.y = Math.max(0, Math.sin(t * 7 - i * 0.9)) * 0.06 - 0.02; });
      }
      const busy = !!typing();
      rip.forEach((d, i) => { const w = ctx.reduced ? 0 : Math.sin(t * (busy ? 8 : 2.2) - i * 0.9); d.scale.setScalar(busy ? 1.15 + 0.5 * w : 0.85 + 0.12 * w); d.position.y = hy - 0.04 + (busy ? w * 0.025 : 0); });
      accent.lerp(accentTarget, ctx.reduced ? 1 : 1 - Math.exp(-6 * dt));
      rimMat.color.copy(accent); rimMat.emissive.copy(accent); hdrMat.color.copy(accent); hdrMat.emissive.copy(accent);
      if (!ctx.reduced) { phone.position.y = Math.sin(t * 1.1) * 0.05; phone.rotation.z = Math.sin(t * 0.8) * 0.018; phone.rotation.y = -0.2 + Math.sin(t * 0.6) * 0.05; }
      else { phone.rotation.y = -0.2; }
    });

    function run(d) {
      if (ctx.disposed) return;
      if (d.type === "user") { addEntry("msg", d.text || "", "user"); }
      else if (d.type === "typing") { if (!typing()) addEntry("typing", "", "bot"); }
      else if (d.type === "bot") {
        const ty = typing(); let y; if (ty) { y = ty.y; removeEntry(ty, false); }
        addEntry("msg", d.text || "", "bot", y);
      } else if (d.type === "channel") accentTarget.set(d.ch === "wa" ? C.green : C.royal);
      ctx.invalidate();
    }
    let chain = Promise.resolve(), pending = 0;
    ctx.onEvent((d) => {
      if (d.type !== "user" && d.type !== "bot" && d.type !== "typing" && d.type !== "channel") return;
      const needs = needsArabicLoad(d.text);
      if (needs || pending) { pending++; chain = chain.then(() => (needs ? loadFonts(true) : 0)).then(() => run(d)).then(() => { pending--; }, () => { pending--; }); }
      else run(d);
    });
    if (opts.greeting) { if (needsArabicLoad(opts.greeting)) await loadFonts(true); addEntry("msg", String(opts.greeting), "bot"); }
    return ctx;
  } catch (e) { ctx.dispose(); return null; }
}
