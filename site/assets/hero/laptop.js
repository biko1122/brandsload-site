// Procedural 3D laptop for the Brandsload hero. Code-only: no textures, no network.
// The screen is a CanvasTexture that paints a miniature of the real page (all copy is read from the DOM).
const W = 1280, H = 800;
const INK = "#0B1F3A", PRI = "#0B63D6", ACC = "#8CC8FF", BG = "#EAF4FF";
const SAMPLE = {
  h1: "Brand it. Print it. Ship it.", lead: "Packaging, labels and print, quoted fast and delivered on time.",
  btn: "Get a quote", href: "#",
  rows: [["01", "Logo design", "$80 - $240", "3 days"], ["02", "Packaging", "$150 - $600", "5 days"], ["03", "Labels", "$60 - $180", "2 days"],
    ["04", "Business cards", "$30 - $90", "2 days"], ["05", "Brand kit", "$200 - $800", "7 days"], ["06", "Signage", "$120 - $500", "6 days"]]
    .map((r) => ({ no: r[0], name: r[1], price: r[2], time: r[3], href: "#" })),
};

const clean = (el) => {
  if (!el) return "";
  const c = el.cloneNode(true);
  c.querySelectorAll("br").forEach((b) => b.replaceWith(" "));
  return c.textContent.replace(/\s+/g, " ").trim();
};
export function readPage() {
  const q = (s, r) => (r || document).querySelector(s);
  const d = { h1: clean(q(".hero h1")), lead: clean(q(".hero .lead")), btn: clean(q(".hero .ctas .btn-primary")) };
  const b = q(".hero .ctas .btn-primary");
  d.href = b ? b.getAttribute("href") || "#" : "#";
  d.rows = [...document.querySelectorAll(".manifest .mrow")].map((r) => ({
    no: clean(q(".mno", r)), name: clean(q(".mname b", r)) || clean(q(".mname", r)), price: clean(q(".mrate", r)), time: clean(q(".mtime", r)), href: r.getAttribute("href") || "#",
  }));
  if (!d.h1 || !d.rows.length) return { ...SAMPLE, rtl: false };
  d.lead = d.lead || SAMPLE.lead; d.btn = d.btn || SAMPLE.btn;
  return d;
}

// ---- keyboard layout (event.code per key; widths in units, rows are stretched to the deck) ----
const dg = [..."1234567890"].map((n) => "Digit" + n), ls = (s) => [...s].map((c) => "Key" + c);
const KROWS = [
  ["Escape", ...Array.from({ length: 12 }, (_, i) => "F" + (i + 1)), "Delete"],
  ["Backquote", ...dg, "Minus", "Equal", "Backspace:1.7"],
  ["Tab:1.5", ...ls("QWERTYUIOP"), "BracketLeft", "BracketRight", "Backslash:1.2"],
  ["CapsLock:1.8", ...ls("ASDFGHJKL"), "Semicolon", "Quote", "Enter:2.1"],
  ["ShiftLeft:2.3", ...ls("ZXCVBNM"), "Comma", "Period", "Slash", "ShiftRight:2.6"],
  ["ControlLeft:1.3", "MetaLeft:1.2", "AltLeft:1.2", "Space:6", "AltRight:1.2", "ControlRight:1.2", "ArrowLeft", "ArrowUp", "ArrowDown", "ArrowRight"],
];

export function createLaptop(THREE, opt) {
  const rtl = !!opt.rtl, data = opt.data || readPage();
  const group = new THREE.Group();
  const DECK = 0.1, BW = 3.2, BD = 2.15, LH = 2.07;

  const mBody = new THREE.MeshStandardMaterial({ color: 0x1b2230, roughness: 0.55, metalness: 0.2 });
  const mKey = new THREE.MeshStandardMaterial({ color: 0x263043, roughness: 0.65, metalness: 0.1 });
  const mPad = new THREE.MeshStandardMaterial({ color: 0x232d3f, roughness: 0.32, metalness: 0.25 });
  const mBlack = new THREE.MeshStandardMaterial({ color: 0x05080e, roughness: 0.4, metalness: 0.1 });
  const mFoot = new THREE.MeshStandardMaterial({ color: 0x0a0d14, roughness: 0.9 });

  const rr = (w, h, r) => {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
  };
  const ext = (shape, depth, bev) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 6 });

  // base (deck + chassis): shape y -> -z, extrusion -> +y
  const bg = ext(rr(BW - 0.03, BD - 0.03, 0.12), DECK - 0.024, 0.012); bg.rotateX(-Math.PI / 2); bg.translate(0, 0.012, 0);
  const base = new THREE.Mesh(bg, mBody); group.add(base);
  // rubber feet
  const footG = new THREE.CylinderGeometry(0.07, 0.07, 0.02, 12);
  [[-1.3, -0.85], [1.3, -0.85], [-1.3, 0.9], [1.3, 0.9]].forEach(([x, z]) => { const f = new THREE.Mesh(footG, mFoot); f.position.set(x, -0.008, z); group.add(f); });
  // front thumb notch
  const notch = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.012, 0.03), mBlack); notch.position.set(0, DECK - 0.002, BD / 2 - 0.045); group.add(notch);
  // speaker slots beside the keys
  const slotG = new THREE.BoxGeometry(0.012, 0.004, 0.3);
  for (let i = 0; i < 6; i++) [-1, 1].forEach((s) => { const m = new THREE.Mesh(slotG, mBlack); m.position.set(s * (1.53 - i * 0.02), DECK + 0.001, -0.35); m.scale.z = 1; group.add(m); });

  // keys (instanced)
  const placed = [], codeMap = new Map();
  const KX = 2.84, GAP = 0.024;
  let z = -0.94;
  KROWS.forEach((row, ri) => {
    const items = row.map((t) => { const [c, w] = t.split(":"); return { c, w: +w || 1 }; });
    const sum = items.reduce((a, b) => a + b.w, 0), u = KX / sum;
    const kd = ri === 0 ? 0.095 : 0.15, kh = ri === 0 ? 0.016 : 0.022;
    let x = -KX / 2;
    items.forEach((it) => {
      const w = it.w * u;
      let k = { x: x + w / 2, z: z + kd / 2, w: w - GAP, d: kd, h: kh, pr: 0 };
      if (it.c === "ArrowUp" || it.c === "ArrowDown") { k.d = kd / 2 - 0.004; k.z += it.c === "ArrowUp" ? -kd / 4 : kd / 4; }
      codeMap.set(it.c, placed.length); placed.push(k); x += w;
    });
    z += kd + (ri === 0 ? 0.045 : 0.03);
  });
  codeMap.set("NumpadEnter", codeMap.get("Enter")); codeMap.set("MetaRight", codeMap.get("ControlRight"));
  const keys = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mKey, placed.length);
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion();
  const setKey = (i) => { const k = placed[i], dip = k.pr > 0 ? 0.02 * Math.min(1, k.pr * 1.6) : 0; P.set(k.x, DECK + (k.h - dip) / 2 - dip * 0.0 + 0.0, k.z); S.set(k.w, k.h + 0.002, k.d); M.compose(P, Q, S); keys.setMatrixAt(i, M); };
  placed.forEach((_, i) => setKey(i)); keys.instanceMatrix.needsUpdate = true; group.add(keys);
  // trackpad
  const tg = ext(rr(1.25, 0.6, 0.06), 0.004, 0.003); tg.rotateX(-Math.PI / 2);
  const pad = new THREE.Mesh(tg, mPad); pad.position.set(0, DECK - 0.002, 0.7); group.add(pad);
  // hinge
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.7, 14), mBody); hinge.rotation.z = Math.PI / 2; hinge.position.set(0, DECK + 0.012, -BD / 2 + 0.02); group.add(hinge);

  // lid: pivots about the hinge; local +z is the screen side, -z the lid back
  const lid = new THREE.Group(); lid.position.set(0, DECK + 0.012, -BD / 2 + 0.035); group.add(lid);
  const lg = ext(rr(BW, LH, 0.1), 0.044, 0.008); lg.translate(0, LH / 2, -0.052);
  lid.add(new THREE.Mesh(lg, mBody));
  const bez = new THREE.Mesh(new THREE.PlaneGeometry(BW - 0.05, LH - 0.04), mBlack); bez.position.set(0, LH / 2, 0.0072); lid.add(bez);
  const SW = 3.04, SH = 1.9, SY = 0.1 + SH / 2;
  const cvs = document.createElement("canvas"); cvs.width = W; cvs.height = H;
  const ctx = cvs.getContext("2d");
  const tex = new THREE.CanvasTexture(cvs); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = opt.anisotropy || 4;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  screen.position.set(0, SY, 0.0085); lid.add(screen);
  const cam = new THREE.Mesh(new THREE.CircleGeometry(0.014, 12), new THREE.MeshBasicMaterial({ color: 0x1c2b44 })); cam.position.set(0, LH - 0.035, 0.009); lid.add(cam);
  // neutral round badge on the lid back
  const badge = new THREE.Mesh(new THREE.RingGeometry(0.07, 0.11, 32), new THREE.MeshStandardMaterial({ color: 0x3b4d6b, roughness: 0.3, metalness: 0.6, side: THREE.DoubleSide }));
  badge.position.set(0, LH / 2, -0.0615); badge.rotation.y = Math.PI; lid.add(badge);

  let open = 0;
  const MAXOPEN = 105 * Math.PI / 180;
  const setOpen = (o) => { open = o; lid.rotation.x = Math.PI / 2 - o * MAXOPEN; };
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
    ctx.direction = rtl ? "rtl" : "ltr"; ctx.textBaseline = "middle";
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
    ctx.font = F(500, 22, "b"); const sub = wrap(data.lead, LW, 2); y += 10; ctx.fillStyle = "#35506f";
    sub.forEach((l) => { text(l, rtl ? W - LX : LX, y + 14, al); y += 32; });
    // button
    ctx.font = F(800, 22, "b"); const bw = Math.min(LW, ctx.measureText(data.btn).width + 96), bh = 62, by = y + 22;
    const bx = mx(LX, bw);
    ctx.fillStyle = hb ? "#083f8c" : PRI; if (hb) { ctx.shadowColor = "rgba(11,99,214,.55)"; ctx.shadowBlur = 24; }
    rrect(bx, by, bw, bh, 31); ctx.fill(); ctx.shadowBlur = 0;
    if (hb) { ctx.strokeStyle = ACC; ctx.lineWidth = 4; ctx.stroke(); }
    ctx.fillStyle = "#fff"; text(fit(data.btn, bw - 70), bx + bw / 2, by + bh / 2 + 1, "center");
    ctx.beginPath(); const ax = rtl ? bx + 28 : bx + bw - 28, dr = rtl ? -1 : 1; ctx.strokeStyle = "#fff"; ctx.lineWidth = 3;
    ctx.moveTo(ax - 8 * dr, by + bh / 2); ctx.lineTo(ax + 8 * dr, by + bh / 2); ctx.lineTo(ax + 2 * dr, by + bh / 2 - 6); ctx.moveTo(ax + 8 * dr, by + bh / 2); ctx.lineTo(ax + 2 * dr, by + bh / 2 + 6); ctx.stroke();
    regions.push({ t: "btn", x: bx, y: by, w: bw, h: bh, href: data.href });
    // service rows
    const RX = 716, RW = 508, RH = 98, n = Math.min(6, data.rows.length);
    data.rows.slice(0, n).forEach((r, i) => {
      const ry = 108 + i * 106, rx = mx(RX, RW), on = hr === i;
      ctx.fillStyle = on ? PRI : "#ffffff"; if (on) { ctx.shadowColor = "rgba(11,99,214,.45)"; ctx.shadowBlur = 22; }
      rrect(rx, ry, RW, RH, 16); ctx.fill(); ctx.shadowBlur = 0; ctx.strokeStyle = on ? ACC : "#cfe3fa"; ctx.lineWidth = on ? 3 : 2; ctx.stroke();
      const ex = rtl ? W - RX : RX, sg = rtl ? -1 : 1;
      ctx.fillStyle = on ? ACC : PRI; ctx.font = F(700, 24, "m"); text(r.no, ex + sg * 24, ry + 32, al);
      ctx.fillStyle = on ? "#fff" : INK; ctx.font = F(800, 26, "b"); text(fit(r.name, RW - 110), ex + sg * 88, ry + 32, al);
      ctx.fillStyle = on ? "#dcecff" : "#35506f"; ctx.font = F(700, 20, "m"); text(fit(r.price, 280), ex + sg * 88, ry + 70, al);
      text(fit(r.time, 150), ex + sg * (RW - 24), ry + 70, ar);
      regions.push({ t: "row", i, x: rx, y: ry, w: RW, h: RH, href: r.href });
    });
    // peek panel: big price and delivery time of the hovered (else first) service
    const pr = data.rows[hr >= 0 ? hr : 0]; if (pr) {
      const px = mx(LX, LW), py = 548, ph = 196, ex = rtl ? W - LX : LX, sg = rtl ? -1 : 1;
      ctx.fillStyle = INK; rrect(px, py, LW, ph, 24); ctx.fill();
      if (hr >= 0) { ctx.strokeStyle = ACC; ctx.lineWidth = 4; ctx.stroke(); }
      ctx.fillStyle = ACC; ctx.font = F(700, 24, "m"); text(pr.no, ex + sg * 32, py + 38, al);
      ctx.fillStyle = "#fff"; ctx.font = F(800, 28, "b"); text(fit(pr.name, LW - 140), ex + sg * 92, py + 38, al);
      let ps = 56; do { ctx.font = F(700, ps, "m"); ps -= 4; } while (ps > 28 && ctx.measureText(pr.price).width > LW - 64);
      ctx.fillStyle = hr >= 0 ? "#fff" : "#b9d8ff"; text(fit(pr.price, LW - 64), ex + sg * 32, py + 106, al);
      ctx.fillStyle = ACC; ctx.font = F(700, 34, "m"); text(fit(pr.time, LW - 64), ex + sg * 32, py + 160, al);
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
    for (let i = 0; i < placed.length; i++) { const k = placed[i]; if (k.pr > 0) { k.pr = Math.max(0, k.pr - dt * 6); setKey(i); any = 1; } }
    if (any || active) { keys.instanceMatrix.needsUpdate = true; changed = true; }
    active = any; return changed || !!any;
  }
  draw();
  return { group, screen, setOpen, getOpen: () => open, update, press, hit, setHover, redraw: () => { dirty = true; }, regions, data, W, H };
}
