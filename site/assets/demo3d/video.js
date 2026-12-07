// "video" scene: a shoppable product turntable on a round plinth, with a price tag and a cart basket.
const { THREE, C, clamp, lerp, createBase, rrShape, slab, loadFonts, canvasTex, mat, blobShadow, easeOutBack, easeInOut, fontHead } = await import("./common.js" + new URL(import.meta.url).search);

function fit(aspect, cam) {
  // content bounds: x -1.8..2.2 (tag..basket), y 0..2.3 (plinth..checkmark); fit both with margin
  let hv = 3.1; if (aspect * hv < 4.7) hv = 4.7 / aspect;
  const cy = 0.95, cx = 0.2, d = hv / 2 / Math.tan((cam.fov * Math.PI) / 360);
  cam.position.set(cx, cy + d * 0.3, d * 0.95); cam.lookAt(cx, cy, 0);
}

export async function build(host, opts) {
  let ctx;
  try { ctx = createBase(host, { fit, freeYaw: true, pitchLimit: 0.25 }); } catch (e) { return null; }
  try {
    await loadFonts(false);
    if (ctx.disposed) return ctx;
    const { pivot } = ctx, root = new THREE.Group(); pivot.add(root);
    const prices = opts.prices || {};
    const TOPY = 0.28;

    // plinth
    const sh = blobShadow(3.4, 3.4, 0.3); sh.position.y = -0.02; root.add(sh);
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.15, 0.28, 28), mat(C.navy, { roughness: 0.45 })); plinth.position.y = 0.14; root.add(plinth);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.04, 28), mat(C.light, { roughness: 0.4, emissive: C.light, emissiveIntensity: 0.15 })); disc.position.y = 0.28; root.add(disc);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.025, 6, 40), mat(C.royal, { emissive: C.royal, emissiveIntensity: 0.5 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.2; root.add(ring);

    // light sweep around the plinth ring + soft product shadow on the plinth top
    const sweep = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.045, 6, 20, 0.9), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 }));
    sweep.rotation.x = Math.PI / 2; sweep.position.y = 0.2; root.add(sweep);
    const pshadow = blobShadow(1.5, 1.5, 0.35); pshadow.position.y = 0.306; pshadow.material.polygonOffset = true; pshadow.material.polygonOffsetFactor = -2; root.add(pshadow);

    // products
    const turn = new THREE.Group(); turn.position.y = TOPY + 0.02; root.add(turn);
    const hop = new THREE.Group(); turn.add(hop);
    const holder = new THREE.Group(); hop.add(holder); // scaled for swap/hop

    function makeMug() {
      const g = new THREE.Group(), body = mat(C.light, { roughness: 0.35, side: THREE.DoubleSide });
      const pts = [[0, 0], [0.32, 0], [0.38, 0.07], [0.41, 0.9], [0.36, 0.93], [0.34, 0.14], [0, 0.12]].map(([x, y]) => new THREE.Vector2(x, y));
      g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 20), body));
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.385, 0.022, 6, 24), mat(C.navy)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.92; g.add(rim);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.412, 0.406, 0.12, 20, 1, true), mat(C.royal, { side: THREE.DoubleSide })); band.position.y = 0.45; g.add(band);
      const h = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 14, Math.PI), body); h.rotation.z = -Math.PI / 2; h.position.set(0.4, 0.5, 0); g.add(h);
      g.scale.setScalar(1.2); return g;
    }
    function makeBag() {
      const g = new THREE.Group(), cloth = mat(0xf2f7fc, { roughness: 0.85 });
      const geo = new THREE.BoxGeometry(1, 1, 0.55, 1, 1, 1), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { if (p.getY(i) > 0) p.setX(i, p.getX(i) * 1.12); else p.setX(i, p.getX(i) * 0.94); }
      geo.computeVertexNormals(); geo.translate(0, 0.5, 0);
      const body = new THREE.Mesh(geo, cloth); body.scale.set(0.95, 0.95, 1); g.add(body);
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.57), mat(C.royal, { roughness: 0.7 })); stripe.position.set(0, 0.45, 0); g.add(stripe);
      const patch = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.01), mat(C.light, { roughness: 0.6 })); patch.position.set(0, 0.45, 0.29); g.add(patch);
      const hm = mat(C.royal, { roughness: 0.6 });
      [0.14, -0.14].forEach((z) => { const h = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 6, 16, Math.PI), hm); h.position.set(0, 0.92, z); g.add(h); });
      g.scale.setScalar(0.95); return g;
    }
    function makeRing() {
      const g = new THREE.Group();
      const a = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.05, 8, 32), mat(C.light, { emissive: C.light, emissiveIntensity: 0.25 })), b = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.03, 8, 28), mat(C.royal, { emissive: C.royal, emissiveIntensity: 0.3 }));
      a.rotation.x = 0.5; b.rotation.set(-0.7, 0.4, 0); g.add(a, b); g.position.y = 0.55; g.userData.spin = [a, b]; return g;
    }
    const makers = { mug: makeMug, bag: makeBag };
    let cur = null, curId = undefined, spinSpeed = 0.7, spinTarget = 0.7, restoring = false;
    function setItem(id) {
      if (id === curId) return; curId = id;
      const old = cur, next = (makers[id] || makeRing)(); holder.add(next); cur = next; next.scale.multiplyScalar(0.001);
      const base = next.scale.x / 0.001;
      const oldBase = old ? old.scale.x : 1;
      ctx.anim(0.45, (p) => { next.scale.setScalar(Math.max(0.001, base * easeOutBack(p))); if (old) old.scale.setScalar(Math.max(0.001, oldBase * (1 - Math.min(1, p * 2.2)))); }, () => { if (old) ctx.disposeObject(old); });
      setTag(id);
    }

    // price tag
    const tag = new THREE.Group(); tag.position.set(-1.05, 1.6, 0.3); root.add(tag);
    const tagPlate = new THREE.Mesh(slab(rrShape(0.86, 0.4, 0.12), 0.05, 0.012), mat(C.paper, { roughness: 0.5 })); tag.add(tagPlate);
    const tagRim = new THREE.Mesh(slab(rrShape(0.92, 0.46, 0.14), 0.03, 0), mat(C.royal, { emissive: C.royal, emissiveIntensity: 0.3 })); tagRim.position.z = -0.03; tag.add(tagRim);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), mat(C.royal)); pin.position.set(0.28 - 0.5, -0.27, 0.0); tag.add(pin);
    const tt = canvasTex(256, 128), tagText = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.4), new THREE.MeshBasicMaterial({ map: tt.tex, transparent: true, toneMapped: false, depthWrite: false }));
    tagText.position.z = 0.065; tag.add(tagText); tag.scale.setScalar(0.001);
    let tagWant = 0;
    function setTag(id) {
      const price = id && prices[id];
      if (!price) { tagWant = 0; return; }
      tt.g.clearRect(0, 0, 256, 128); tt.g.font = fontHead(66, false); tt.g.textAlign = "center"; tt.g.textBaseline = "middle"; tt.g.fillStyle = "#0B63D6";
      let px = 66; while (tt.g.measureText(price).width > 236 && px > 24) { px -= 4; tt.g.font = fontHead(px, false); }
      tt.g.fillText(String(price), 128, 68); tt.tex.needsUpdate = true; tagWant = 1;
    }

    // basket
    const basket = new THREE.Group(); basket.position.set(1.65, 0, 0.35); root.add(basket);
    const bm = mat(C.royal, { roughness: 0.5, side: THREE.DoubleSide });
    const bb = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.38, 14, 1, true), bm); bb.position.y = 0.22; basket.add(bb);
    const bf = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.03, 14), bm); bf.position.y = 0.04; basket.add(bf);
    const br = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.03, 6, 20), mat(C.light, { emissive: C.light, emissiveIntensity: 0.3 })); br.rotation.x = Math.PI / 2; br.position.y = 0.41; basket.add(br);
    const bh = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.025, 6, 20, Math.PI), mat(C.navy)); bh.position.y = 0.41; basket.add(bh);
    const bs = blobShadow(1.2, 1.2, 0.25); bs.position.y = -0.01; basket.add(bs);
    const dotM = mat(C.light, { emissive: C.light, emissiveIntensity: 0.4 });
    const dots = []; for (let i = 0; i < 5; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), dotM); d.position.set(-0.24 + i * 0.12, 0.62, 0); d.scale.setScalar(0.001); basket.add(d); dots.push(d); }
    let cnt = 0, basketPop = 0;
    function setCount(n) {
      n = clamp(n | 0, 0, 5); const prev = cnt; cnt = n;
      dots.forEach((d, i) => { const on = i < n, was = i < prev; if (on !== was) ctx.anim(0.35, (p) => d.scale.setScalar(Math.max(0.001, on ? easeOutBack(p) : 1 - p))); });
    }
    const basketLocal = new THREE.Vector3(); // target inside turn frame

    // checkout burst
    const fx = new THREE.Group(); root.add(fx);
    function checkout() {
      [[C.royal, 0], [C.light, 0.14]].forEach(([col, delay]) => {
        const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.03, 6, 40), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.9 }));
        m.rotation.x = Math.PI / 2; m.position.y = 0.32; fx.add(m); m.scale.setScalar(0.001);
        setTimeout(() => {
          if (ctx.disposed) return;
          ctx.anim(0.8, (p) => { m.scale.setScalar(0.9 + p * 0.9); m.material.opacity = 0.9 * (1 - p); }, () => ctx.disposeObject(m));
        }, ctx.reduced ? 0 : delay * 1000);
      });
      const ck = new THREE.Group(); ck.position.set(0, 1.7, 0.4);
      const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 20), mat(C.royal, { emissive: C.royal, emissiveIntensity: 0.35 })); disk.rotation.x = Math.PI / 2; ck.add(disk);
      const cs = new THREE.Shape(); cs.moveTo(-0.17, 0.01); cs.lineTo(-0.1, 0.08); cs.lineTo(-0.03, 0.01); cs.lineTo(0.15, 0.19); cs.lineTo(0.22, 0.12); cs.lineTo(-0.03, -0.13); cs.closePath();
      const chk = new THREE.Mesh(new THREE.ExtrudeGeometry(cs, { depth: 0.04, bevelEnabled: false }), new THREE.MeshBasicMaterial({ color: 0xffffff })); chk.position.set(0, -0.03, 0.045); ck.add(chk);
      fx.add(ck); ck.scale.setScalar(0.001);
      const sparks = []; for (let i = 0; i < 14; i++) {
        const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.06 + (i % 3) * 0.02), new THREE.MeshBasicMaterial({ color: i % 2 ? C.light : C.royal }));
        const a = (i / 14) * Math.PI * 2; s.userData.v = new THREE.Vector3(Math.cos(a) * (0.9 + (i % 3) * 0.3), 1.3 + (i % 4) * 0.25, Math.sin(a) * 0.5 + 0.2); s.position.copy(ck.position); fx.add(s); sparks.push(s);
      }
      ctx.anim(1.5, (p) => {
        ck.scale.setScalar(Math.max(0.001, easeOutBack(Math.min(1, p * 3)) * (1 - Math.max(0, p - 0.8) * 5)));
        const t = p * 1.5; sparks.forEach((s) => { const v = s.userData.v; s.position.set(ck.position.x + v.x * t * 0.9, ck.position.y + v.y * t * 0.5 - 1.8 * t * t * 0.5, ck.position.z + v.z * t); s.rotation.set(t * 4, t * 3, 0); s.scale.setScalar(Math.max(0.001, 1 - p * p)); });
      }, () => { ctx.disposeObject(ck); sparks.forEach((s) => ctx.disposeObject(s)); });
    }

    // hop product into the basket
    let hopping = false;
    function doHop(n) {
      if (hopping || !cur) { setCount(n); return; }
      hopping = true;
      const target = new THREE.Vector3(basket.position.x, 0.62, basket.position.z);
      const from = hop.position.clone();
      ctx.anim(0.85, (p) => {
        // target converted from root space into the (rotating) turntable frame: hop group counter-rotates
        hop.rotation.y = -turn.rotation.y;
        const tx = lerp(0, target.x, easeInOut(p)), tz = lerp(0, target.z, easeInOut(p));
        const ca = Math.cos(ang), sa = Math.sin(ang);
        hop.position.set(tx * ca - tz * sa, Math.sin(p * Math.PI) * 0.3 + (target.y - TOPY - 0.02) * easeInOut(p), tx * sa + tz * ca);
        hop.scale.setScalar(Math.max(0.001, 1 - Math.max(0, p - 0.65) * 2.8));
      }, () => {
        hop.position.copy(from); hop.rotation.y = 0; setCount(n);
        ctx.anim(0.4, (p) => hop.scale.setScalar(Math.max(0.001, easeOutBack(p))), () => { hopping = false; });
        ctx.anim(0.4, (p) => { basket.scale.setScalar(1 + Math.sin(p * Math.PI) * 0.12); });
      });
    }

    // loop
    let ang = 0;
    ctx.ticks.push((dt, t) => {
      spinSpeed = ctx.damp(spinSpeed, spinTarget, 3, dt);
      if (!ctx.reduced) ang += spinSpeed * dt;
      ang += ctx.dragDX; ctx.dragDX = 0;
      turn.rotation.y = ang;
      if (cur && cur.userData.spin) { cur.userData.spin[0].rotation.z += ctx.reduced ? 0 : dt * 1.4; cur.userData.spin[1].rotation.z -= ctx.reduced ? 0 : dt * 1.9; }
      const ts = tag.scale.x / 1.4, tw = ctx.damp(ts, tagWant ? 1 : 0.001, 8, dt); tag.scale.setScalar(Math.max(0.001, tw * 1.4)); tag.visible = tw > 0.01;
      tag.position.y = 1.6 + (ctx.reduced ? 0 : Math.sin(t * 1.6) * 0.05); tag.rotation.y = 0.15 + (ctx.reduced ? 0 : Math.sin(t * 0.9) * 0.08);
      if (!ctx.reduced) { ring.rotation.z += dt * 0.2; sweep.rotation.z -= dt * 1.6; }
      const ps = hop.scale.x * (hopping ? 1 : 1); pshadow.scale.setScalar(cur ? Math.max(0.001, ps * (cur.userData.spin ? 0.6 : 1)) : 0.001);
    });
    root.rotation.y = -0.2;

    ctx.onEvent((d) => {
      switch (d.type) {
        case "item": setItem(d.id == null ? null : d.id); break;
        case "add": if (d.id && d.id !== curId) setItem(d.id); doHop(d.count == null ? cnt + 1 : d.count); break;
        case "checkout": checkout(); break;
        case "pause": spinTarget = 0; break;
        case "play": spinTarget = 0.7; break;
      }
    });
    setItem(null);
    return ctx;
  } catch (e) { ctx.dispose(); return null; }
}
