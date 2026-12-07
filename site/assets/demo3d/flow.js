// "flow" scene: a lead token moving through four automation stations on a floor track.
// Wide hosts: one row. Narrow hosts (< 420 px): a 2x2 snake so label text stays readable.
const { THREE, C, AR, clamp, createBase, rrShape, loadFonts, needsArabicLoad, wrapLines, canvasTex, mat, blobShadow, easeInOut, fontHead } = await import("./common.js" + new URL(import.meta.url).search);

const SP = 1.28, START_GAP = 0.95, TRAY_GAP = 1.2, PED = 0.64;
const SCORE = { hot: 0x0b7a4b, warm: 0xe0a100, cold: 0x8ca3bf };
const LBL_W = 400, LBL_H = 180;

export async function build(host, opts) {
  let ctx, narrow = false;
  const fit = (aspect, cam, w) => {
    narrow = (w || 999) < 420;
    if (narrow) {
      let hv = 3.6; if (aspect * hv < 4.5) hv = 4.5 / aspect;
      const d = hv / 2 / Math.tan((cam.fov * Math.PI) / 360), el = 1.08; // 62 degrees
      cam.position.set(0, 0.15 + d * Math.sin(el), 0.45 + d * Math.cos(el)); cam.lookAt(0, 0.15, 0.45);
    } else {
      let hv = 3.3; if (aspect * hv < 7.5) hv = 7.5 / aspect;
      const d = hv / 2 / Math.tan((cam.fov * Math.PI) / 360);
      cam.position.set(0, 0.65 + d * 0.55, d * 0.83); cam.lookAt(0, 0.65, 0);
    }
  };
  try { ctx = createBase(host, { fit, yawLimit: 0.7 }); } catch (e) { return null; }
  try {
    await loadFonts(document.documentElement.dir === "rtl");
    if (ctx.disposed) return ctx;
    const { pivot } = ctx, root = new THREE.Group(); pivot.add(root);
    const dirSign = () => (document.documentElement.dir === "rtl" ? -1 : 1);
    let dir = dirSign();
    // slot positions (x, z); computed per layout
    let pStart, pTray, pSt = [];
    function computeSlots() {
      dir = dirSign();
      if (narrow) {
        const cx = 0.9, zb = -1.1, zf = 0.9;
        pSt = [[-cx, zb], [cx, zb], [cx, zf], [-cx, zf]].map(([x, z]) => [x * dir, z]);
        pStart = [-1.72 * dir, zb]; pTray = [-1.72 * dir, zf];
      } else {
        pSt = [0, 1, 2, 3].map((i) => [dir * (-1.5 * SP + i * SP), 0]);
        pStart = [pSt[0][0] - dir * START_GAP, 0]; pTray = [pSt[3][0] + dir * TRAY_GAP, 0];
      }
    }

    // floor track: polyline segments + moving dashes
    const trackMat = mat(C.light, { roughness: 0.7, emissive: C.light, emissiveIntensity: 0.12 });
    const segs = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 0.4), trackMat); m.position.y = 0.03; root.add(m); segs.push(m); }
    const NDASH = 24, dash = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.02, 0.06), mat(0xffffff, { roughness: 0.6 }), NDASH); dash.frustumCulled = false; root.add(dash);
    let path = [], plen = 0, running = false, dashOff = 0;
    const startPad = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 20), mat(C.royal, { emissive: C.royal, emissiveIntensity: 0.25 })); startPad.position.y = 0.07; root.add(startPad);
    const sh = blobShadow(8, 4.4, 0.22); sh.position.y = -0.01; root.add(sh);

    // tray
    const tray = new THREE.Group(); root.add(tray);
    const trayM = mat(C.royal, { roughness: 0.5 }), trayLite = mat(C.light, { roughness: 0.5 });
    const tf = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.8), trayM); tf.position.y = 0.06; tray.add(tf);
    [[0, 0.4, 0.9, 0.2, 0.06], [0, -0.4, 0.9, 0.2, 0.06], [0.45, 0, 0.06, 0.2, 0.86], [-0.45, 0, 0.06, 0.2, 0.86]].forEach(([x, z, w, h, d]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), trayLite); m.position.set(x, 0.15, z); tray.add(m);
    });
    const trayGlow = new THREE.PointLight(0x8cc8ff, 0, 3); trayGlow.position.set(0, 0.6, 0); tray.add(trayGlow);

    // stations
    const stations = [];
    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group(); root.add(g);
      const m = mat(0x0f4fb0, { roughness: 0.5 }), cap = mat(C.paper, { roughness: 0.45, emissive: C.royal, emissiveIntensity: 0 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(PED, PED * 0.7, PED), m); base.position.y = PED * 0.35 + 0.06; g.add(base);
      const top = new THREE.Mesh(new THREE.BoxGeometry(PED + 0.08, 0.08, PED + 0.08), cap); top.position.y = PED * 0.7 + 0.1; g.add(top);
      const ringM = mat(C.royal, { emissive: C.royal, emissiveIntensity: 0 });
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 6, 20), ringM); ring.rotation.x = Math.PI / 2; ring.position.y = PED * 0.7 + 0.16; g.add(ring);
      const lt = canvasTex(LBL_W, LBL_H);
      const lbl = new THREE.Mesh(new THREE.PlaneGeometry(1, LBL_H / LBL_W), new THREE.MeshBasicMaterial({ map: lt.tex, transparent: true, toneMapped: false, depthWrite: false }));
      lbl.renderOrder = 4; g.add(lbl);
      stations.push({ g, cap, ringM, lt, lbl, text: "", lit: 0, litT: 0, state: "idle", ly: 1.55 });
    }
    function drawLabel(s) {
      const g = s.lt.g, W = LBL_W, H = LBL_H, active = s.state === "active", prev = s.state === "prev";
      g.clearRect(0, 0, W, H);
      const bg = active ? "#0B63D6" : prev ? "#8CC8FF" : "#F7FBFF", fg = active ? "#FFFFFF" : "#0B1F3A";
      g.fillStyle = bg; g.beginPath(); g.roundRect(6, 6, W - 12, H - 12, 34); g.fill();
      g.lineWidth = 6; g.strokeStyle = active ? "#0B63D6" : "#8CC8FF"; g.stroke();
      const text = s.text;
      if (!text) { g.fillStyle = "rgba(11,31,58,0.18)"; [[66, 0.7], [102, 0.45]].forEach(([y, w]) => { g.beginPath(); g.roundRect(W / 2 - (W * w) / 2, y, W * w, 18, 9); g.fill(); }); }
      else {
        const ar = AR.test(text); g.direction = ar ? "rtl" : "ltr"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = fg;
        let px = 58, lines; const maxW = W - 36;
        for (; px >= 30; px -= 3) { g.font = fontHead(px, ar); lines = wrapLines(g, text, maxW, 99); if (lines.length <= 2 && lines.every((l) => g.measureText(l).width <= maxW)) break; }
        g.font = fontHead(px, ar); lines = wrapLines(g, text, maxW, 2);
        const lh = px * 1.15, y0 = H / 2 - ((lines.length - 1) * lh) / 2;
        lines.forEach((l, i) => g.fillText(l, W / 2, y0 + i * lh + 2));
      }
      s.lt.tex.needsUpdate = true;
    }
    const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(1, 1, 1), tmpP = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
    function layout() {
      computeSlots();
      path = [pStart, ...pSt, pTray].map(([x, z]) => new THREE.Vector2(x, z));
      plen = 0; const lens = [];
      for (let i = 0; i < segs.length; i++) {
        const a = path[i], b = path[i + 1], len = a.distanceTo(b); lens.push(len); plen += len;
        const m = segs[i]; m.scale.set(len + 0.3, 1, 1); m.position.set((a.x + b.x) / 2, 0.03, (a.y + b.y) / 2); m.rotation.y = -Math.atan2(b.y - a.y, b.x - a.x);
      }
      path.lens = lens;
      startPad.position.set(pStart[0], 0.07, pStart[1]); tray.position.set(pTray[0], 0, pTray[1]); tray.scale.setScalar(narrow ? 0.8 : 1);
      stations.forEach((s, i) => {
        s.g.position.set(pSt[i][0], 0, pSt[i][1]);
        const w = narrow ? 1.7 : SP * 0.94; s.lbl.scale.set(w, w, 1);
        s.ly = narrow ? 0.2 : 1.45; s.lbl.position.set(0, s.ly, narrow ? 0.85 : 0.1); s.lbl.rotation.x = narrow ? -1.15 : -0.35;
        drawLabel(s);
      });
      placeDashes(0);
    }
    function placeDashes(off) {
      const step = plen / NDASH; let k = 0;
      for (let n = 0; n < NDASH; n++) {
        let d = (n * step + off) % plen, i = 0; while (i < 4 && d > path.lens[i]) { d -= path.lens[i]; i++; }
        const a = path[i], b = path[i + 1], f = d / path.lens[i];
        tmpP.set(a.x + (b.x - a.x) * f, 0.07, a.y + (b.y - a.y) * f);
        tmpQ.setFromAxisAngle(UP, -Math.atan2(b.y - a.y, b.x - a.x));
        tmpM.compose(tmpP, tmpQ, tmpS); dash.setMatrixAt(k++, tmpM);
      }
      dash.instanceMatrix.needsUpdate = true;
    }
    ctx.onResize = () => { const was = narrow; if (was !== lastNarrow) { lastNarrow = was; layout(); reset(); } };
    let lastNarrow = narrow;

    // token
    const tokM = mat(C.royal, { roughness: 0.4, emissive: C.royal, emissiveIntensity: 0.25, transparent: true });
    const token = new THREE.Group(); root.add(token);
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.36), tokM); token.add(cube);
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(cube.geometry), new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 })); cube.add(edge);
    const tokCol = new THREE.Color(C.royal), tokTarget = new THREE.Color(C.royal);
    const tokPos = new THREE.Vector3();
    let tokY = 0, bob = 0, tokScale = 1, tokAlpha = 1;
    const stationTop = PED * 0.7 + 0.2 + 0.19;
    const posFor = (i) => (i < 0 ? new THREE.Vector3(pStart[0], 0.32, pStart[1]) : new THREE.Vector3(pSt[i][0], stationTop, pSt[i][1]));
    function setScore(sc) { if (SCORE[sc] !== undefined) tokTarget.set(SCORE[sc]); }

    // sparks
    const sparks = [];
    function burst() {
      for (let i = 0; i < 12; i++) {
        const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.05 + (i % 3) * 0.015), new THREE.MeshBasicMaterial({ color: i % 3 ? C.light : 0xffffff }));
        root.add(m);
        const a = (i / 12) * Math.PI * 2; m.userData.v = new THREE.Vector3(Math.cos(a) * 0.7, 1.6 + (i % 4) * 0.3, Math.sin(a) * 0.5); sparks.push(m);
      }
      ctx.anim(1.1, (p) => { sparks.forEach((m) => { const v = m.userData.v, t = p * 1.1; m.position.set(pTray[0] + v.x * t, 0.4 + v.y * t - 2.2 * t * t, pTray[1] + v.z * t); m.rotation.set(t * 5, t * 4, 0); m.scale.setScalar(Math.max(0.001, 1 - p * p)); }); },
        () => { sparks.splice(0).forEach((m) => ctx.disposeObject(m)); });
    }

    let moveA = null, pulse = 0;
    function moveTo(i) {
      const from = tokPos.clone(), to = posFor(i); tokScale = 1; ctx.cancel(moveA);
      moveA = ctx.anim(0.75, (p) => { const e = easeInOut(p); tokPos.lerpVectors(from, to, e); tokY = Math.sin(p * Math.PI) * 0.2; }, () => { tokY = 0; });
    }
    function setLights(i) {
      stations.forEach((s, k) => { s.state = k === i ? "active" : k < i ? "prev" : "idle"; s.litT = k === i ? 1 : k < i ? 0.35 : 0; drawLabel(s); });
    }
    function reset() {
      running = false; ctx.cancel(moveA); tokScale = 1; tokAlpha = 1; tokY = 0; pulse = 0; trayGlow.intensity = 0;
      tokPos.copy(posFor(-1)); tokCol.copy(tokTarget);
      stations.forEach((s) => { s.state = "idle"; s.litT = 0; if (ctx.reduced) s.lit = 0; drawLabel(s); });
    }

    ctx.ticks.push((dt, t) => {
      tokCol.lerp(tokTarget, ctx.reduced ? 1 : 1 - Math.exp(-8 * dt));
      tokM.color.copy(tokCol); tokM.emissive.copy(tokCol); tokM.opacity = tokAlpha;
      edge.material.opacity = 0.55 * tokAlpha;
      bob = ctx.reduced ? 0 : Math.sin(t * 2.4) * 0.04;
      token.position.set(tokPos.x, tokPos.y + tokY + bob, tokPos.z);
      token.scale.setScalar(Math.max(0.001, tokScale * (1 + pulse * 0.25)));
      if (!ctx.reduced) cube.rotation.y += dt * 0.8; else cube.rotation.y = 0.5;
      if (running && !ctx.reduced) { dashOff = (dashOff + dt * 0.9) % plen; placeDashes(dashOff); }
      stations.forEach((s) => {
        s.lit = ctx.damp(s.lit, s.litT, 8, dt); s.cap.emissiveIntensity = s.lit * 0.9; s.ringM.emissiveIntensity = 0.2 + s.lit * 1.2;
        s.cap.emissive.set(C.royal); s.ringM.color.setHex(s.lit > 0.05 ? C.light : C.royal);
        if (!ctx.reduced) s.lbl.position.y = s.ly + (s.state === "active" ? Math.sin(t * 3) * 0.03 : 0);
      });
    });

    function start(d) {
      layout(); reset(); running = true; if (d.score) setScore(d.score); tokCol.copy(tokTarget);
      const steps = Array.isArray(d.steps) ? d.steps : [];
      stations.forEach((s, i) => { s.text = steps[i] == null ? "" : String(steps[i]); s.state = "idle"; drawLabel(s); });
    }
    function done(d) {
      if (d.score) setScore(d.score);
      const sc = d.score || "warm", to = new THREE.Vector3(pTray[0], 0.36, pTray[1]), from = tokPos.clone();
      ctx.cancel(moveA); running = false;
      ctx.anim(0.7, (p) => { const e = easeInOut(p); tokPos.lerpVectors(from, to, e); tokY = Math.sin(Math.min(1, p) * Math.PI) * 0.45 * (1 - p); }, () => {
        tokY = 0;
        if (sc === "hot") burst();
        if (sc === "warm") ctx.anim(1.2, (p) => { pulse = Math.max(0, Math.sin(p * Math.PI * 2)); trayGlow.intensity = pulse * 1.5; }, () => { pulse = 0; trayGlow.intensity = 0; });
        if (sc === "cold") ctx.anim(0.9, (p) => { tokAlpha = 1 - 0.55 * p; tokScale = 1 - 0.15 * p; });
        if (sc === "hot") ctx.anim(0.5, (p) => { trayGlow.intensity = 2 * (1 - p); });
      });
      stations.forEach((s) => { s.state = "prev"; s.litT = 0.35; drawLabel(s); });
    }

    lastNarrow = narrow; layout(); reset();
    ctx.onEvent((d) => {
      if (needsArabicLoad(d.steps && d.steps.join(" "))) { loadFonts(true).then(() => ctx.disposed || start(d)); return; }
      switch (d.type) {
        case "reset": layout(); reset(); break;
        case "select": setScore(d.score); if (!running) tokCol.copy(tokTarget); break;
        case "start": start(d); break;
        case "step": { const i = clamp(d.i | 0, 0, 3); running = true; if (d.score) setScore(d.score); setLights(i); moveTo(i); break; }
        case "done": done(d); break;
      }
    });
    return ctx;
  } catch (e) { if (ctx) ctx.dispose(); return null; }
}
