// Procedural 3D laptop for the Brandsload hero. Code-only: no textures, no network.
// PBR metal/glass materials; the screen is a 2048x1280 CanvasTexture that paints a miniature of the real page (all copy is read from the DOM).
const W = 1280, H = 800, SC = 1.6; // logical screen size; the canvas is SC times larger for crisp text
const INK = "#0B1F3A", PRI = "#0B63D6", ACC = "#8CC8FF", BG = "#EAF4FF";

const clean = (el) => {
  if (!el) return "";
  const c = el.cloneNode(true);
  c.querySelectorAll("br").forEach((b) => b.replaceWith(" "));
  return c.textContent.replace(/\s+/g, " ").trim();
};
// returns null when the page has no hero copy or no service cards (the caller then keeps the static poster)
export function readPage() {
  const q = (s, r) => (r || document).querySelector(s);
  const d = { h1: clean(q(".hero h1")), lead: clean(q(".hero .lead")), btn: clean(q(".hero .ctas .btn-primary")) };
  const b = q(".hero .ctas .btn-primary");
  d.href = b ? b.getAttribute("href") || "#" : "#";
  const first = (t) => { const m = t.match(/^.*?[.!?؟。](\s|$)/); return (m ? m[0] : t).trim(); };
  d.rows = [...document.querySelectorAll(".svc")].map((r) => ({
    no: r.getAttribute("data-no") || "", name: clean(q(".svc-name", r)), cat: clean(q(".svc-cat", r)), time: clean(q(".svc-pill", r)), desc: first(clean(q(".svc-desc", r))), href: r.getAttribute("href") || "#",
  }));
  if (!d.rows.length) d.rows = [...document.querySelectorAll(".manifest .mrow")].map((r) => ({
    no: clean(q(".mno", r)), name: clean(q(".mname b", r)) || clean(q(".mname", r)), cat: "", time: clean(q(".mtime", r)), desc: "", href: r.getAttribute("href") || "#",
  }));
  if (!d.h1 || !d.rows.length) return null;
  return d;
}

// ---- keyboard layout (event.code per key; every row totals 15 units so key widths come in a few sizes -> few instanced draw calls) ----
const dg = [..."1234567890"].map((n) => "Digit" + n), ls = (s) => [...s].map((c) => "Key" + c);
const KROWS = [
  ["Escape", ...Array.from({ length: 12 }, (_, i) => "F" + (i + 1)), "Delete:2"],
  ["Backquote", ...dg, "Minus", "Equal", "Backspace:2"],
  ["Tab:1.5", ...ls("QWERTYUIOP"), "BracketLeft", "BracketRight", "Backslash:1.5"],
  ["CapsLock:1.75", ...ls("ASDFGHJKL"), "Semicolon", "Quote", "Enter:2.25"],
  ["ShiftLeft:2.25", ...ls("ZXCVBNM"), "Comma", "Period", "Slash", "ShiftRight:2.75"],
  ["ControlLeft:1.25", "MetaLeft:1.25", "AltLeft:1.25", "Space:4.75", "AltRight:1.25", "ControlRight:1.25", "ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"],
];

export function createLaptop(THREE, opt) {
  const rtl = !!opt.rtl, data = opt.data || readPage(), low = !!opt.low;
  const group = new THREE.Group();
  const DECK = 0.1, BW = 3.2, BD = 2.15, LH = 2.07, WELL = DECK - 0.034, KH = 0.05;

  // ---- PBR materials (reflections come from the scene environment map) ----
  const mBody = new THREE.MeshPhysicalMaterial({ color: 0x42464e, roughness: 0.36, metalness: 0.9, clearcoat: 0.3, clearcoatRoughness: 0.35 });
  const mKey = new THREE.MeshPhysicalMaterial({ color: 0x1f2329, roughness: 0.62, metalness: 0.0, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color(0x3d4c68) });
  const mPad = new THREE.MeshPhysicalMaterial({ color: 0x15171b, roughness: 0.22, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 0.55 });
  const mBezel = new THREE.MeshPhysicalMaterial({ color: 0x040507, roughness: 0.14, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05 });
  const mBlack = new THREE.MeshStandardMaterial({ color: 0x050608, roughness: 0.6, metalness: 0.2 });
  const mFoot = new THREE.MeshStandardMaterial({ color: 0x0b0c0f, roughness: 0.95, metalness: 0 });
  const mMetal = new THREE.MeshPhysicalMaterial({ color: 0x3a3f48, roughness: 0.28, metalness: 1, clearcoat: 0.2 });
  const mChrome = new THREE.MeshPhysicalMaterial({ color: 0xb6c0d0, roughness: 0.12, metalness: 1, clearcoat: 1, side: THREE.DoubleSide });

  if (low) [mBody, mPad, mBezel, mMetal, mChrome].forEach((m) => { m.clearcoat = 0; }); // cheaper shading on weak devices
  const rr = (w, h, r, cx, cy) => {
    cx = cx || 0; cy = cy || 0;
    const s = new THREE.Shape(), x = cx - w / 2, y = cy - h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  };
  const ext = (shape, depth, bev, seg, cseg) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: seg == null ? (low ? 2 : 4) : seg, curveSegments: cseg || (low ? 5 : 10) });

  // ---- keyboard layout first (the recessed well is cut to its size) ----
  const placed = [], codeMap = new Map();
  const KX = 2.84, U = KX / 15, GAP = 0.026;
  let z = -0.94;
  KROWS.forEach((row, ri) => {
    const kd = ri === 0 ? 0.095 : 0.15; let x = -KX / 2;
    row.forEach((t) => {
      const [c, wu] = t.split(":"), w = (+wu || 1) * U;
      const k = { x: x + w / 2, z: z + kd / 2, w: w - GAP, d: kd, h: KH, pr: 0, r: ri };
      if (c === "ArrowUp" || c === "ArrowDown") { k.d = kd / 2 - 0.004; k.z += c === "ArrowUp" ? -kd / 4 : kd / 4; }
      codeMap.set(c, placed.length); placed.push(k); x += w;
    });
    z += kd + (ri === 0 ? 0.045 : 0.03);
  });
  codeMap.set("NumpadEnter", codeMap.get("Enter")); codeMap.set("MetaRight", codeMap.get("ControlRight"));
  let minZ = 9, maxZ = -9; placed.forEach((k) => { minZ = Math.min(minZ, k.z - k.d / 2); maxZ = Math.max(maxZ, k.z + k.d / 2); });
  const wellZ = (minZ + maxZ) / 2, wellD = maxZ - minZ + 0.12;

  // ---- base: bevelled aluminium slab with a recessed keyboard well (shape y -> -z, extrusion -> +y) ----
  const bs = rr(BW - 0.04, BD - 0.04, 0.13);
  bs.holes.push(rr(2.96, wellD, 0.04, 0, -wellZ));
  const bg = ext(bs, DECK - 0.04, 0.02); bg.rotateX(-Math.PI / 2); bg.translate(0, 0.02, 0);
  const base = new THREE.Mesh(bg, mBody); base.castShadow = !low; group.add(base);
  const floor = new THREE.Mesh(new THREE.BoxGeometry(2.96, 0.004, wellD), new THREE.MeshStandardMaterial({ color: 0x07080b, roughness: 0.9 })); floor.position.set(0, WELL - 0.002, wellZ); group.add(floor);
  const underside = new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.1, BD - 0.1), mBlack); underside.rotation.x = Math.PI / 2; underside.position.y = 0.0005; group.add(underside);
  // rubber feet
  const footG = new THREE.BoxGeometry(0.55, 0.022, 0.14);
  [[-1.05, -0.88], [1.05, -0.88], [-1.05, 0.88], [1.05, 0.88]].forEach(([x, zz]) => { const f = new THREE.Mesh(footG, mFoot); f.position.set(x, -0.006, zz); group.add(f); });
  // side ports (USB-C x2, USB-A, jack, card slot) cut into the chassis edge
  [[-1, 0.3, 0.17], [-1, 0.0, 0.17], [-1, -0.28, 0.07], [1, 0.3, 0.17], [1, 0.0, 0.3], [1, -0.4, 0.2]].forEach(([sd, zz, l]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.024, l), mBlack); m.position.set(sd * 1.588, 0.05, zz); group.add(m);
    const ring = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.032, l + 0.02), mMetal); ring.position.set(sd * 1.6, 0.05, zz); group.add(ring);
  });
  // thumb notch in the front lip
  const notch = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.42, 4, 8), mBlack); notch.rotation.z = Math.PI / 2; notch.position.set(0, DECK - 0.012, BD / 2 - 0.015); group.add(notch);
  // speaker grilles: perforation (alphaMap dots) either side of the trackpad
  const gc = document.createElement("canvas"); gc.width = gc.height = 64; const gx = gc.getContext("2d"); gx.fillStyle = "#000"; gx.fillRect(0, 0, 64, 64); gx.fillStyle = "#fff";
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { gx.beginPath(); gx.arc(16 + a * 32 + (b ? 16 : 0), 16 + b * 32, 9, 0, 7); gx.fill(); gx.beginPath(); gx.arc((16 + a * 32 + (b ? 16 : 0) + 32) % 64, 16 + b * 32, 9, 0, 7); gx.fill(); }
  const gtex = new THREE.CanvasTexture(gc); gtex.wrapS = gtex.wrapT = THREE.RepeatWrapping; gtex.repeat.set(9, 7);
  const gm = new THREE.MeshStandardMaterial({ color: 0x050608, roughness: 0.7, alphaMap: gtex, alphaTest: 0.5, side: THREE.DoubleSide });
  [-1, 1].forEach((sd) => { const g = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.56), gm); g.rotation.x = -Math.PI / 2; g.position.set(sd * 1.16, DECK + 0.0008, 0.7); group.add(g); });

  // ---- keycaps: individually bevelled rounded caps, one InstancedMesh per cap size ----
  const bev = 0.008, groups = new Map();
  placed.forEach((k) => {
    const id = k.w.toFixed(3) + "|" + k.d.toFixed(3);
    let g = groups.get(id); if (!g) { g = { w: k.w, d: k.d, list: [] }; groups.set(id, g); }
    k.gi = g.list.length; g.list.push(k); k.g = g;
  });
  const dirtyG = new Set();
  groups.forEach((g) => {
    const geo = ext(rr(g.w - 2 * bev, g.d - 2 * bev, 0.022), KH - 2 * bev, bev, low ? 1 : 2, low ? 3 : 5); geo.rotateX(-Math.PI / 2); geo.translate(0, bev, 0);
    g.mesh = new THREE.InstancedMesh(geo, mKey, g.list.length); group.add(g.mesh);
  });
  const M = new THREE.Matrix4(), cc = new THREE.Color();
  const setKey = (k) => { const dip = k.pr > 0 ? 0.012 * Math.min(1, k.pr * 1.6) : 0; M.makeTranslation(k.x, WELL - dip, k.z); k.g.mesh.setMatrixAt(k.gi, M); dirtyG.add(k.g.mesh); };
  placed.forEach((k, i) => { setKey(k); cc.set(k.r === 0 ? 0x181b20 : 0x1f2329).multiplyScalar(0.9 + ((i * 37) % 7) * 0.02); k.g.mesh.setColorAt(k.gi, cc); });
  groups.forEach((g) => { g.mesh.instanceMatrix.needsUpdate = true; g.mesh.instanceColor.needsUpdate = true; });
  // backlit legends: one additive canvas over the caps, soft glow around the glyphs
  const LBL = { Escape: "esc", Delete: "del", Backquote: "`", Minus: "-", Equal: "=", Backspace: "back", Tab: "tab", BracketLeft: "[", BracketRight: "]", Backslash: "\\", CapsLock: "caps", Semicolon: ";", Quote: "'", Enter: "enter", ShiftLeft: "shift", ShiftRight: "shift", Comma: ",", Period: ".", Slash: "/", ControlLeft: "ctrl", ControlRight: "ctrl", MetaLeft: "super", AltLeft: "alt", AltRight: "alt", ArrowLeft: "‹", ArrowRight: "›", ArrowUp: "˄", ArrowDown: "˅", Space: "" };
  const lc = document.createElement("canvas"), LS = 700, LW2 = 2048; lc.width = LW2; lc.height = Math.ceil((maxZ - minZ) * LS) + 8;
  const lx = lc.getContext("2d"); lx.textAlign = "center"; lx.textBaseline = "middle";
  const LOX = (LW2 / LS - KX) / 2;
  const glyphs = []; codeMap.forEach((i, code) => {
    if (code === "NumpadEnter" || code === "MetaRight") return;
    const k = placed[i]; let t = LBL[code]; if (t === undefined) t = code.replace(/^(Key|Digit)/, ""); if (t) glyphs.push([t, (k.x + KX / 2 + LOX) * LS, (k.z - minZ) * LS + 4, Math.round(k.d * LS * (t.length > 1 ? 0.3 : 0.46))]);
  });
  [[10, "#4aa3ff", 0.9], [0, "#d6ecff", 1]].forEach(([blur, col, a]) => { lx.shadowColor = "#4aa3ff"; lx.shadowBlur = blur; lx.globalAlpha = a; lx.fillStyle = col; glyphs.forEach(([t, gx2, gy, fs]) => { lx.font = "700 " + fs + "px Manrope, sans-serif"; lx.fillText(t, gx2, gy); }); });
  const ltex = new THREE.CanvasTexture(lc); ltex.colorSpace = THREE.SRGBColorSpace; ltex.anisotropy = 8;
  const lg2 = new THREE.PlaneGeometry(LW2 / LS, lc.height / LS); lg2.rotateX(-Math.PI / 2);
  const legend = new THREE.Mesh(lg2, new THREE.MeshBasicMaterial({ map: ltex, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  legend.position.set(0, WELL + KH + 0.0012, minZ + lc.height / LS / 2 - 4 / LS); group.add(legend);

  // ---- glass trackpad with a bevelled edge in a thin groove ----
  const gg = ext(rr(1.3, 0.65, 0.07), 0.001, 0.001, 1); gg.rotateX(-Math.PI / 2);
  const groove = new THREE.Mesh(gg, mBlack); groove.position.set(0, DECK - 0.003, 0.7); group.add(groove);
  const tg = ext(rr(1.24, 0.59, 0.06), 0.002, 0.006, 3); tg.rotateX(-Math.PI / 2);
  const pad = new THREE.Mesh(tg, mPad); pad.position.set(0, DECK + 0.0, 0.7); group.add(pad);

  // ---- hinge barrels ----
  const LID_Y = DECK + 0.022, LID_Z = -BD / 2 + 0.035;
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.7, 20), mMetal); hinge.rotation.z = Math.PI / 2; hinge.position.set(0, LID_Y - 0.002, LID_Z - 0.015); group.add(hinge);
  [-1, 1].forEach((sd) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 24), mBody); b.rotation.z = Math.PI / 2; b.position.set(sd * 1.1, LID_Y - 0.002, LID_Z - 0.015); group.add(b); });

  // ---- lid: pivots about the hinge; local +z is the screen side, -z the lid back ----
  const lid = new THREE.Group(); lid.position.set(0, LID_Y, LID_Z); group.add(lid);
  const lg = ext(rr(BW - 0.04, LH - 0.04, 0.1), 0.02, 0.02); lg.translate(0, LH / 2, -0.04);
  const lidBody = new THREE.Mesh(lg, mBody); lidBody.castShadow = !low; lid.add(lidBody);
  const bez = new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.09, LH - 0.09), mBezel); bez.position.set(0, LH / 2, 0.002); lid.add(bez);
  const SW = 3.04, SH = 1.9, SY = 0.1 + SH / 2;
  // soft additive glow around the display edge
  const ec = document.createElement("canvas"); ec.width = 512; ec.height = 320; const ex2 = ec.getContext("2d");
  ex2.shadowColor = "rgba(120,190,255,1)"; ex2.shadowBlur = 60; ex2.shadowOffsetX = 3000; ex2.fillStyle = "#fff"; ex2.fillRect(-3000 + 100, 80, 312, 160);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(SW + 0.5, SH + 0.5 * 0.625), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(ec), transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  glow.position.set(0, SY, 0.003); lid.add(glow);
  const cvs = document.createElement("canvas"); cvs.width = W * SC; cvs.height = H * SC;
  const ctx = cvs.getContext("2d");
  const tex = new THREE.CanvasTexture(cvs); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = opt.anisotropy || 4; tex.generateMipmaps = true; tex.minFilter = THREE.LinearMipmapLinearFilter;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  screen.position.set(0, SY, 0.004); lid.add(screen);
  // glass cover: additive specular only, so it reflects the environment without dimming the display
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(SW + 0.04, SH + 0.04), new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, envMapIntensity: 0.9 }));
  cover.position.set(0, SY, 0.0052); cover.visible = !low; lid.add(cover);
  const cam = new THREE.Mesh(new THREE.CircleGeometry(0.014, 16), new THREE.MeshBasicMaterial({ color: 0x1c2b44 })); cam.position.set(0, LH - 0.038, 0.0065); lid.add(cam);
  // soft diagonal glass sheen that slides with the pointer
  const sc2 = document.createElement("canvas"); sc2.width = 512; sc2.height = 256; const sg = sc2.getContext("2d");
  sg.setTransform(1, 0, -0.7, 1, 90, 0); const gd = sg.createLinearGradient(100, 0, 360, 0);
  gd.addColorStop(0, "rgba(255,255,255,0)"); gd.addColorStop(0.45, "rgba(255,255,255,0.09)"); gd.addColorStop(0.55, "rgba(255,255,255,0.03)"); gd.addColorStop(1, "rgba(255,255,255,0)");
  sg.fillStyle = gd; sg.fillRect(0, 0, 512, 256);
  const stex = new THREE.CanvasTexture(sc2); stex.repeat.set(0.55, 1); stex.offset.set(0.2, 0);
  const sheen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: stex, transparent: true, depthWrite: false, toneMapped: false }));
  sheen.position.set(0, SY, 0.006); lid.add(sheen);
  const setSheen = (v) => { stex.offset.x = 0.22 + Math.max(-1, Math.min(1, v)) * 0.2; };
  // neutral glossy logo glyph on the lid back (ring with a dot; not any real brand)
  const gl = rr(0.3, 0.3, 0.09); gl.holes.push(rr(0.2, 0.2, 0.055));
  const glyph = new THREE.Mesh(new THREE.ExtrudeGeometry(gl, { depth: 0.004, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2, curveSegments: 6 }), mChrome);
  glyph.rotation.y = Math.PI; glyph.position.set(0, LH / 2, -0.0615); lid.add(glyph);
  const dot = new THREE.Mesh(new THREE.CircleGeometry(0.04, 20), mChrome); dot.rotation.y = Math.PI; dot.position.set(0, LH / 2, -0.0612); lid.add(dot);

  // faint mirror image of the base and lid below the ground (fades out within a few cm), built from shared geometry
  let refl = null;
  if (!low) {
    const rm = new THREE.MeshBasicMaterial({ color: 0x6b7f9f, transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide });
    rm.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying float vRY;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvRY = (modelMatrix * vec4(transformed, 1.0)).y;");
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying float vRY;").replace("#include <dithering_fragment>", "#include <dithering_fragment>\ngl_FragColor.a *= 1.0 - smoothstep(0.0, 0.5, -vRY - 0.03);");
    };
    refl = new THREE.Group(); refl.scale.y = -1; refl.position.y = -0.074; group.add(refl);
    refl.add(new THREE.Mesh(bg, rm));
    const rl = new THREE.Group(); rl.position.copy(lid.position); refl.add(rl); rl.add(new THREE.Mesh(lg, rm)); refl.userData.lid = rl;
  }

  let open = 0;
  const MAXOPEN = 105 * Math.PI / 180;
  const setOpen = (o) => { open = o; lid.rotation.x = Math.PI / 2 - o * MAXOPEN; if (refl) refl.userData.lid.rotation.x = lid.rotation.x; };
  setOpen(0);

  // ---- screen painting ----
  const regions = []; // {t:'row'|'btn', i, x,y,w,h, href}
  let hr = -1, hb = false, dirty = true;
  const fam = (w, f) => (f === "h" ? (rtl ? `${w} $PX "Noto Kufi Arabic", "Archivo", sans-serif` : `${w} $PX "Archivo", "Noto Kufi Arabic", sans-serif`)
    : f === "m" ? `${w} $PX "JetBrains Mono", ui-monospace, monospace` : (rtl ? `${w} $PX "Manrope", "Noto Kufi Arabic", sans-serif` : `${w} $PX "Manrope", "Noto Kufi Arabic", sans-serif`));
  const F = (w, px, f) => fam(w, f).replace("$PX", px + "px");
  const mx = (x, w) => (rtl ? W - x - w : x);
  const rrect = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); };
  function wrap(t, maxW, maxLines) {
    const words = t.split(" "), out = []; let cur = "";
    for (const w of words) { const n = cur ? cur + " " + w : w; if (ctx.measureText(n).width > maxW && cur) { out.push(cur); cur = w; } else cur = n; }
    if (cur) out.push(cur);
    if (out.length > maxLines) { out.length = maxLines; let l = out[maxLines - 1]; while (l.length > 1 && ctx.measureText(l + "…").width > maxW) l = l.slice(0, -1); out[maxLines - 1] = l + "…"; }
    return out;
  }
  const fit = (t, maxW) => { if (ctx.measureText(t).width <= maxW) return t; while (t.length > 1 && ctx.measureText(t + "…").width > maxW) t = t.slice(0, -1); return t + "…"; };
  const text = (t, x, y, align) => { ctx.textAlign = align; ctx.fillText(t, x, y); };

  function draw() {
    dirty = false; regions.length = 0;
    const al = rtl ? "right" : "left", ar = rtl ? "left" : "right";
    ctx.setTransform(SC, 0, 0, SC, 0, 0); ctx.direction = rtl ? "rtl" : "ltr"; ctx.textBaseline = "middle";
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#cfe3fa"; ctx.beginPath(); ctx.arc(mx(1100, 0), 330, 330, 0, 7); ctx.fill(); ctx.fillStyle = "#dcecff"; ctx.beginPath(); ctx.arc(mx(120, 0), 760, 240, 0, 7); ctx.fill();
    // header
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, 76); ctx.fillStyle = "#cfe3fa"; ctx.fillRect(0, 76, W, 2);
    ctx.direction = "ltr"; ctx.font = F(900, 34, "h"); const w1 = ctx.measureText("Brands").width, w2 = ctx.measureText("Load").width;
    const wx = rtl ? W - 56 - w1 - w2 : 56; ctx.textAlign = "left"; ctx.fillStyle = INK; ctx.fillText("Brands", wx, 40); ctx.fillStyle = PRI; ctx.fillText("Load", wx + w1, 40);
    ctx.direction = rtl ? "rtl" : "ltr";
    [[860, 90], [962, 100], [1074, 70]].forEach(([x, w]) => { ctx.fillStyle = "#dbeafe"; rrect(mx(x, w), 30, w, 16, 8); ctx.fill(); });
    ctx.fillStyle = PRI; rrect(mx(1160, 64), 24, 64, 28, 14); ctx.fill();
    // headline
    const LX = 56, LW = 624; let s = 62, lines;
    for (; s >= 34; s -= 4) { ctx.font = F(900, s, "h"); lines = wrap(data.h1, LW, 99); if (lines.length <= 3) break; }
    ctx.font = F(900, s, "h"); lines = wrap(data.h1, LW, 3);
    const lh = s * (rtl ? 1.3 : 1.08); let y = 112 + lh / 2; ctx.fillStyle = INK;
    lines.forEach((l) => { text(l, rtl ? W - LX : LX, y, al); y += lh; });
    ctx.font = F(500, 22, "b"); const sub = data.lead ? wrap(data.lead, LW, 2) : []; y += 10; ctx.fillStyle = "#35506f";
    sub.forEach((l) => { text(l, rtl ? W - LX : LX, y + 14, al); y += 32; });
    // button
    if (data.btn) {
    ctx.font = F(800, 22, "b"); const bw = Math.min(LW, ctx.measureText(data.btn).width + 96), bh = 62, by = y + 22;
    const bx = mx(LX, bw);
    ctx.fillStyle = hb ? "#083f8c" : PRI; if (hb) { ctx.shadowColor = "rgba(11,99,214,.55)"; ctx.shadowBlur = 24; }
    rrect(bx, by, bw, bh, 31); ctx.fill(); ctx.shadowBlur = 0;
    if (hb) { ctx.strokeStyle = ACC; ctx.lineWidth = 4; ctx.stroke(); }
    ctx.fillStyle = "#fff"; text(fit(data.btn, bw - 70), bx + bw / 2, by + bh / 2 + 1, "center");
    ctx.beginPath(); const ax = rtl ? bx + 28 : bx + bw - 28, dr = rtl ? -1 : 1; ctx.strokeStyle = "#fff"; ctx.lineWidth = 3;
    ctx.moveTo(ax - 8 * dr, by + bh / 2); ctx.lineTo(ax + 8 * dr, by + bh / 2); ctx.lineTo(ax + 2 * dr, by + bh / 2 - 6); ctx.moveTo(ax + 8 * dr, by + bh / 2); ctx.lineTo(ax + 2 * dr, by + bh / 2 + 6); ctx.stroke();
    regions.push({ t: "btn", x: bx, y: by, w: bw, h: bh, href: data.href });
    }
    // service rows: number, name, category (small) and delivery time. No prices.
    const RX = 716, RW = 508, RH = 98, n = Math.min(6, data.rows.length);
    data.rows.slice(0, n).forEach((r, i) => {
      const ry = 108 + i * 106, rx = mx(RX, RW), on = hr === i;
      ctx.fillStyle = on ? PRI : "#ffffff"; if (on) { ctx.shadowColor = "rgba(11,99,214,.45)"; ctx.shadowBlur = 22; }
      rrect(rx, ry, RW, RH, 16); ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = on ? ACC : "#cfe3fa"; ctx.lineWidth = on ? 3 : 2; ctx.stroke();
      const ex = rtl ? W - RX : RX, sg = rtl ? -1 : 1;
      ctx.fillStyle = on ? ACC : PRI; ctx.font = F(700, 26, "m"); text(r.no, ex + sg * 24, ry + RH / 2, al);
      ctx.fillStyle = on ? "#fff" : INK; ctx.font = F(800, 26, "b"); text(fit(r.name, RW - 110), ex + sg * 88, ry + 34, al);
      ctx.fillStyle = on ? "#dcecff" : "#5a7391"; ctx.font = F(700, 17, "b"); text(fit(r.cat, 220), ex + sg * 88, ry + 72, al);
      ctx.fillStyle = on ? "#fff" : PRI; ctx.font = F(700, 20, "m"); text(fit(r.time, 190), ex + sg * (RW - 24), ry + 72, ar);
      regions.push({ t: "row", i, x: rx, y: ry, w: RW, h: RH, href: r.href });
    });
    // peek panel: name, category, delivery time and first sentence of the description of the hovered (else first) service
    const pr = data.rows[hr >= 0 ? hr : 0]; if (pr) {
      const px = mx(LX, LW), py = 548, ph = 196, ex = rtl ? W - LX : LX, sg = rtl ? -1 : 1;
      ctx.fillStyle = INK; rrect(px, py, LW, ph, 24); ctx.fill();
      if (hr >= 0) { ctx.strokeStyle = ACC; ctx.lineWidth = 4; ctx.stroke(); }
      ctx.fillStyle = ACC; ctx.font = F(700, 24, "m"); text(pr.no, ex + sg * 32, py + 36, al);
      ctx.fillStyle = "#fff"; ctx.font = F(800, 32, "b"); text(fit(pr.name, LW - 250), ex + sg * 92, py + 36, al);
      ctx.fillStyle = ACC; ctx.font = F(700, 19, "b"); text(fit(pr.cat, 200), ex + sg * (LW - 32), py + 36, ar);
      ctx.fillStyle = hr >= 0 ? "#fff" : "#b9d8ff"; ctx.font = F(700, 38, "m"); text(fit(pr.time, LW - 64), ex + sg * 32, py + 90, al);
      ctx.fillStyle = "#b9d8ff"; ctx.font = F(500, 20, "b"); wrap(pr.desc || "", LW - 64, 2).forEach((l, k) => text(l, ex + sg * 32, py + 138 + k * 28, al));
    }
    tex.needsUpdate = true;
  }

  function hit(px, py) { for (const r of regions) if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return r; return null; }
  function setHover(r) {
    const nr = r && r.t === "row" ? r.i : -1, nb = !!(r && r.t === "btn");
    if (nr !== hr || nb !== hb) { hr = nr; hb = nb; dirty = true; }
  }
  const press = (code) => { const i = codeMap.get(code); if (i === undefined) return false; placed[i].pr = 1; return true; };
  let active = 0;
  function update(dt) {
    let changed = false;
    if (dirty) { draw(); changed = true; }
    let any = 0;
    for (let i = 0; i < placed.length; i++) { const k = placed[i]; if (k.pr > 0) { k.pr = Math.max(0, k.pr - dt * 6); setKey(k); any = 1; } }
    if (any || active) { dirtyG.forEach((m) => { m.instanceMatrix.needsUpdate = true; }); dirtyG.clear(); changed = true; }
    active = any; return changed || !!any;
  }
  draw();
  return { group, screen, setSheen, lid, setOpen, getOpen: () => open, update, press, hit, setHover, redraw: () => { dirty = true; }, regions, data, W, H };
}
