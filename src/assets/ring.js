/* 3D packaging ring for the home page hero, from the home prototype. Loaded by home.js.
   Draws only while something is moving, so it costs nothing at rest. */
import * as THREE from './three.module.min.js';
export const makeStage = (box, { lite = false, solo = '', onPick = () => {} } = {}) => {
  const T = THREE, TAU = Math.PI * 2;
  const renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, lite ? 1.5 : 2));
  renderer.useLegacyLights = true; /* keeps the light levels the ring was designed with */
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.shadowMap.enabled = !lite;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.setAttribute('aria-hidden', 'true');
  box.append(canvas);

  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(27, 1, 1, 60);

  /* Soft studio reflections, built from a few glowing panels. */
  {
    const room = new T.Scene();
    room.background = new T.Color(0x5c7a66);
    const panel = (x, y, z, w, h, power) => {
      const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(power, power, power), side: T.DoubleSide }));
      m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
    };
    panel(0, 9, 2, 10, 8, 5); panel(-9, 3, 4, 3, 9, 7); panel(9, 2, 3, 2, 8, 3); panel(0, 1, 11, 9, 4, 1.2);
    const pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(room, .03).texture;
    pm.dispose();
  }
  const sun = new T.DirectionalLight(0xfff6e6, 1.7);
  sun.position.set(-5, 9, 7);
  sun.castShadow = !lite;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -4, near: 1, far: 26 });
  sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; sun.shadow.radius = 5;
  scene.add(sun);

  /* Materials */
  const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .5, envMapIntensity: .55, ...o });
  const clear = (o = {}) => new T.MeshPhysicalMaterial({ color: 0xffffff, transparent: true, opacity: .26, roughness: .06, clearcoat: 1, envMapIntensity: 1.5, depthWrite: false, ...o });
  const white = std(0xf7f8f4), cream = std(0xf4e9cf, { roughness: .4 }), green = std(0x3c7d48, { roughness: .4 });
  const add = (parent, geo, mat, x = 0, y = 0, z = 0, cast = true) => {
    const m = new T.Mesh(geo, mat);
    m.position.set(x, y, z); m.castShadow = cast && !mat.transparent; m.receiveShadow = !mat.transparent;
    parent.add(m); return m;
  };
  const print = (w, h, draw) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); draw(g, w, h);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  };
  const font = (g, px, weight = 700) => { g.font = `${weight} ${px}px Besley, Georgia, serif`; };
  const slab = (w, h, r, d) => {
    const s = new T.Shape(), x = w / 2, y = h / 2;
    s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y);
    s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
    return new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 6 });
  };
  const tablet = new T.SphereGeometry(.1, 20, 12).scale(1, 1, .55);
  const capsule = new T.CapsuleGeometry(.055, .13, 6, 14).rotateZ(.7);

  /* Blister card: seven days by four times. Tap a bubble and its tablet drops out, then comes back. */
  const pops = new Map();
  let bubbles, tablets;
  const mtx = new T.Matrix4(), q = new T.Quaternion(), v = new T.Vector3(), sc = new T.Vector3();
  const cell = i => [(i % 7 - 3) * .33, 1.98 - (i / 7 | 0) * .52];
  const setBlister = (i, t) => {
    const [x, y] = cell(i);
    let py = y, pz = .12, s = 1, d = 1;
    if (t >= 0) {
      d = t < 2.6 ? .3 : Math.min(1, .3 + (t - 2.6) * 2);
      if (t < 1.1) { pz = .12 + t * 2.2; py = y + t * .9 - 4.2 * t * t; s = t > .85 ? Math.max(0, 1 - (t - .85) * 4) : 1; }
      else s = t < 2.6 ? 0 : Math.min(1, (t - 2.6) * 2);
    }
    q.setFromEuler(new T.Euler(t > 0 && t < 1.1 ? t * 7 : 0, 0, 0));
    tablets.setMatrixAt(i, mtx.compose(v.set(x, py, pz), q, sc.setScalar(Math.max(s, .0001))));
    q.identity();
    bubbles.setMatrixAt(i, mtx.compose(v.set(x, y, .075), q, sc.set(1, 1.25, d)));
    tablets.instanceMatrix.needsUpdate = bubbles.instanceMatrix.needsUpdate = true;
  };
  const blister = () => {
    const g = new T.Group(), card = new T.Group();
    card.position.y = .02; card.rotation.x = -.1; g.add(card);
    const w = 2.5, h = 2.9;
    add(card, slab(w, h, .1, .05), white, 0, h / 2, 0);
    const tex = print(1000, 1160, (c, W, H) => {
      c.fillStyle = '#fbfcf8'; c.fillRect(0, 0, W, H);
      c.fillStyle = '#155a34'; c.fillRect(0, 0, W, 170);
      c.fillStyle = '#fff'; font(c, 62); c.fillText('Weekly blister card', 50, 82);
      font(c, 32, 500); c.fillText('Sample. No patient details.', 50, 134);
      c.textAlign = 'center'; c.fillStyle = '#14231a'; font(c, 38);
      ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].forEach((d, i) => c.fillText(d, 500 + (i - 3) * 132, 226));
      ['Morning', 'Noon', 'Evening', 'Bedtime'].forEach((d, i) => {
        const y = H - (1.98 - i * .52) / h * H;
        c.fillStyle = i % 2 ? '#fbfcf8' : '#e3ecdf'; c.fillRect(24, y - 104, W - 48, 208);
        c.fillStyle = '#155a34'; font(c, 32); c.fillText(d, 500, y + 97);
      });
    });
    add(card, new T.PlaneGeometry(w - .06, h - .06), new T.MeshStandardMaterial({ map: tex, roughness: .75, envMapIntensity: .3 }), 0, h / 2, .066, false);
    tablets = new T.InstancedMesh(tablet, std(0xffffff, { roughness: .35 }), 28);
    [0xf6d9a8, 0xffffff, 0xe58f2a, 0xbcd8bd].forEach((c, r) => { for (let k = 0; k < 7; k++) tablets.setColorAt(r * 7 + k, new T.Color(c)); });
    bubbles = new T.InstancedMesh(new T.SphereGeometry(.13, 22, 10, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI / 2), clear({ opacity: .34 }), 28);
    tablets.castShadow = !lite;
    for (let i = 0; i < 28; i++) setBlister(i, -1);
    tablets.frustumCulled = bubbles.frustumCulled = false;
    card.add(tablets, bubbles);
    return g;
  };

  /* Amber bottles */
  const vial = (r, h, label) => {
    const g = new T.Group();
    const amber = new T.MeshPhysicalMaterial({ color: 0xd8690a, transparent: true, opacity: .74, roughness: .1, clearcoat: 1, envMapIntensity: 1.1, side: T.DoubleSide, depthWrite: false });
    const pts = [[0, .02], [r - .06, .02], [r, .08], [r, h - .1], [r - .07, h], [r - .07, h + .1]].map(p => new T.Vector2(...p));
    const inside = new T.InstancedMesh(capsule, std(0xffffff, { roughness: .3 }), 46);
    for (let i = 0; i < 46; i++) {
      const a = i * 2.4, d = (r - .17) * Math.sqrt((i % 9 + .5) / 9);
      q.setFromEuler(new T.Euler(i * 1.7, i * 2.3, i));
      inside.setMatrixAt(i, mtx.compose(v.set(Math.cos(a) * d, .14 + (i / 9 | 0) * .15 * (h / 1.8), Math.sin(a) * d), q, sc.setScalar(1.1)));
      inside.setColorAt(i, new T.Color(i % 3 ? 0xfff2d8 : 0x7fb087));
    }
    inside.frustumCulled = false;
    g.add(inside);
    const glass = add(g, new T.LatheGeometry(pts, 56), amber); glass.renderOrder = 2;
    const cap = r + .04;
    add(g, new T.CylinderGeometry(cap, cap, .4, 56), white, 0, h + .24, 0);
    add(g, new T.CylinderGeometry(cap - .06, cap, .05, 56), white, 0, h + .465, 0);
    const ridge = new T.InstancedMesh(new T.BoxGeometry(.03, .3, .035), white, 44);
    for (let i = 0; i < 44; i++) {
      const a = i / 44 * TAU; q.setFromEuler(new T.Euler(0, -a, 0));
      ridge.setMatrixAt(i, mtx.compose(v.set(Math.cos(a) * cap, h + .23, Math.sin(a) * cap), q, sc.setScalar(1)));
    }
    ridge.frustumCulled = false; g.add(ridge);
    const tex = print(1024, 512, (c, W, H) => {
      c.fillStyle = '#fcfdfa'; c.fillRect(0, 0, W, H); c.fillStyle = '#155a34'; c.fillRect(0, 0, W, 104);
      c.textAlign = 'center'; c.fillStyle = '#fff'; font(c, 58); c.fillText(label, W / 2, 72);
      c.fillStyle = '#14231a'; font(c, 50); c.fillText('Sample label', W / 2, 200);
      font(c, 34, 500); c.fillText('No patient details', W / 2, 256);
      c.fillStyle = '#c6d5c2'; [310, 352, 394, 436].forEach((y, i) => c.fillRect(W / 2 - 190, y, i % 2 ? 260 : 380, 14));
    });
    const lab = add(g, new T.CylinderGeometry(r + .012, r + .012, h * .56, 56, 1, true, -1.45, 2.9), new T.MeshStandardMaterial({ map: tex, roughness: .6, envMapIntensity: .5 }), 0, h * .5, 0);
    lab.renderOrder = 3;
    return g;
  };
  const bottles = () => {
    const g = new T.Group();
    const a = vial(.7, 1.8, 'Traditional bottle'); a.position.set(-.35, .02, 0); a.rotation.y = .1;
    const b = vial(.44, 1.05, 'Bottle'); b.position.set(.86, .02, .38); b.rotation.y = -.12;
    g.add(a, b); return g;
  };

  /* Multi-dose strip rising from its box */
  const strip = () => {
    const g = new T.Group(), W = 1.14, H = .78, n = 3, base = .62;
    const bend = y => Math.sin((y - base) * 1.5) * .16;
    const sheet = (k, side) => {
      const p = new T.PlaneGeometry(W, H, 18, 14), a = p.attributes.position;
      for (let i = 0; i < a.count; i++) {
        const x = a.getX(i), y = a.getY(i), e = (1 - (2 * x / W) ** 4) * (1 - (2 * y / H) ** 4), wy = base + H * (k + .5) + y;
        a.setXYZ(i, x, wy, bend(wy) + side * .13 * e);
      }
      p.computeVertexNormals(); return p;
    };
    const names = ['Bedtime', 'Evening', 'Morning'], tones = [[0xffffff, 0xe58f2a], [0xbcd8bd, 0xffffff, 0xf6d9a8], [0xe58f2a, 0xffffff, 0x7fb087, 0xf6d9a8]];
    for (let k = 0; k < n; k++) {
      add(g, sheet(k, -1), std(0xf1f5ee, { side: T.DoubleSide }));
      tones[k].forEach((c, i, all) => {
        const y = base + H * k + .2 + (i % 2) * .05;
        const m = add(g, i % 2 ? capsule : tablet, std(c, { roughness: .35 }), (i - (all.length - 1) / 2) * .235, y, bend(y) + .03);
        m.rotation.z = i * 1.1;
      });
      const tex = print(700, 480, (c, w, h) => {
        c.clearRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(253,254,251,.96)'; c.fillRect(0, 0, w, 226);
        c.fillStyle = '#155a34'; font(c, 80); c.fillText(names[k], 46, 100);
        c.fillStyle = '#14231a'; font(c, 36, 500); c.fillText('Sample. No patient details.', 46, 160);
        c.strokeStyle = '#155a34'; c.lineWidth = 7; c.setLineDash([18, 14]); c.beginPath(); c.moveTo(0, 4); c.lineTo(w, 4); c.stroke();
      });
      const f = add(g, sheet(k, 1), new T.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: .5, clearcoat: .08, clearcoatRoughness: .5, envMapIntensity: .12, depthWrite: false }));
      f.renderOrder = 2;
    }
    add(g, new T.BoxGeometry(1.6, .66, .95), white, 0, .34, 0);
    add(g, new T.BoxGeometry(1.24, .02, .12), std(0x1c3b29), 0, .672, 0);
    const front = print(960, 396, (c, w, h) => {
      c.fillStyle = '#155a34'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; font(c, 82); c.fillText('Multi-dose packs', 60, 180);
      font(c, 46, 500); c.fillText('Sorted by time of day', 60, 262);
    });
    add(g, new T.PlaneGeometry(1.6, .66), new T.MeshStandardMaterial({ map: front, roughness: .5, envMapIntensity: .5 }), 0, .34, .477, false);
    return g;
  };

  /* Unit-dose sheet with one square torn off */
  const unit = () => {
    const g = new T.Group();
    const face = print(400, 400, (c, w, h) => {
      c.fillStyle = '#eef2ec'; c.fillRect(0, 0, w, h); c.fillStyle = '#155a34'; c.fillRect(0, 0, w, 84);
      c.textAlign = 'center'; c.fillStyle = '#fff'; font(c, 48); c.fillText('1 dose', w / 2, 60);
      c.fillStyle = '#14231a'; font(c, 36, 500); c.fillText('Sample', w / 2, 372);
    });
    const foil = std(0xdfe5e0, { metalness: .55, roughness: .3, envMapIntensity: 1 }), paper = new T.MeshStandardMaterial({ map: face, roughness: .35, metalness: .15, envMapIntensity: .7 });
    const dome = new T.SphereGeometry(.24, 28, 12, 0, TAU, 0, Math.PI / 2).rotateX(Math.PI / 2).scale(1, 1, .8);
    const one = (p, x, y, c, cap) => {
      const u = new T.Group(); u.position.set(x, y, 0); p.add(u);
      add(u, slab(.78, .78, .05, .03), foil);
      add(u, new T.PlaneGeometry(.77, .77), paper, 0, 0, .045, false);
      const m = add(u, cap ? capsule : tablet, std(c, { roughness: .32 }), 0, -.02, .12); m.scale.setScalar(1.45);
      add(u, dome, clear({ opacity: .3 }), 0, -.02, .05);
      return u;
    };
    const s = new T.Group(); s.rotation.x = -.1; s.position.set(-.2, .03, -.1); g.add(s);
    [[-1, 0], [0, 0], [-1, 1], [0, 1], [1, 1], [-1, 2], [0, 2], [1, 2]].forEach(([x, y], i) => one(s, x * .83, .42 + y * .83, [0xe58f2a, 0xffffff, 0xbcd8bd, 0xf6d9a8][i % 4], i % 3 === 1));
    const loose = one(g, .86, .4, 0xe58f2a, true); loose.position.z = .55; loose.rotation.set(-.38, -.34, -.08);
    return g;
  };

  /* The counter: one long deep green top. The packages stand on it and turn as a flat ring.
     solo draws one package with nothing under it, for the still pictures. */
  const ids = ['blister', 'multi', 'bottles', 'unit'], make = { blister, multi: strip, bottles, unit };
  if (!solo) {
    const top = add(scene, new T.BoxGeometry(60, .3, 11.8), std(0x123c29, { roughness: .6, envMapIntensity: .3 }), 0, -.15, 3.1, false);
    top.receiveShadow = true;
  }
  const stops = ids.map((id, i) => {
    const g = new T.Group(); g.add(make[id]());
    if (id === 'unit') g.position.y = 0;
    g.visible = !solo || solo === id;
    g.userData = { id, i }; scene.add(g); return g;
  });

  const st = { ang: 0, to: 0, /* angle now and wanted */ px: 0, pxTo: 0, py: 0, pyTo: 0 };
  let picked = 0, raf = 0, last = 0, visible = true, W = 1, H = 1;
  let RX = 3.7;
  const place = () => {
    for (const g of stops) {
      const a = g.userData.i / 4 * TAU + st.ang, near = (Math.cos(a) + 1) / 2;
      g.position.set(Math.sin(a) * RX, 0, Math.cos(a) * 1.75 - .5);
      g.scale.setScalar(.8 + .2 * near);
      g.rotation.y = Math.sin(a) * -.35 + st.px * .5 * near;
    }
    cam.position.x = st.px * -.5; cam.position.y = 2.05 - st.py * .3;
    cam.lookAt(0, 1.3, 0);
  };
  const draw = () => { place(); renderer.render(scene, cam); };
  const tick = now => {
    raf = 0;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now;
    const k = 1 - Math.exp(-dt * 8);
    st.ang += (st.to - st.ang) * k; st.px += (st.pxTo - st.px) * k; st.py += (st.pyTo - st.py) * k;
    for (const [i, t] of pops) { const n = t + dt; setBlister(i, n > 3.2 ? -1 : n); n > 3.2 ? pops.delete(i) : pops.set(i, n); }
    draw();
    if (pops.size || Math.abs(st.to - st.ang) + Math.abs(st.pxTo - st.px) + Math.abs(st.pyTo - st.py) > .0015) wake();
  };
  const wake = () => { if (!raf && visible) { raf = requestAnimationFrame(tick); } };
  const start = () => { if (!raf) last = performance.now(); wake(); };

  const pick = (id, jump) => {
    const i = ids.indexOf(id); if (i < 0) return;
    picked = i;
    const want = -i / 4 * TAU; st.to = want + Math.round((st.ang - want) / TAU) * TAU;
    if (jump) st.ang = st.to + (jump === 'enter' ? .55 : 0); /* on arrival the ring settles a last few degrees */
    start();
  };
  const size = () => {
    W = box.clientWidth || 1; H = box.clientHeight || 1;
    renderer.setSize(W, H, false);
    cam.aspect = W / H;
    /* Wide: packages stand right of the copy. Narrow: the chosen one fills the counter. */
    const wide = W > 860;
    RX = wide ? Math.min(2.6, Math.max(1.2, cam.aspect * 1.3 - 1.6)) : 2.9;
    cam.position.z = wide ? 10.6 : Math.max(9.8, 8.6 / Math.max(cam.aspect, .55));
    if (wide) cam.setViewOffset(W, H, -W * .245, -H * .085, W, H); else cam.clearViewOffset();
    cam.updateProjectionMatrix(); draw();
  };
  const ro = new ResizeObserver(size); ro.observe(box);
  const io = new IntersectionObserver(e => { visible = e[0].isIntersecting; if (visible) start(); }); io.observe(box);

  /* Drag to turn, tap to choose or pop. Vertical swipes still scroll the page. */
  const ray = new T.Raycaster(), at = new T.Vector2();
  const hit = e => {
    const r = canvas.getBoundingClientRect();
    at.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2);
    ray.setFromCamera(at, cam);
    if (picked === 0) { const b = ray.intersectObject(bubbles)[0]; if (b) return { pop: b.instanceId }; }
    const m = ray.intersectObjects(stops, true)[0]; if (!m) return null;
    let o = m.object; while (o && !o.userData.id) o = o.parent;
    return o && { id: o.userData.id };
  };
  let grab = null;
  canvas.addEventListener('pointerdown', e => { grab = { x: e.clientX, a: st.to, moved: false, id: e.pointerId }; });
  canvas.addEventListener('pointermove', e => {
    if (grab) {
      const dx = e.clientX - grab.x;
      if (!grab.moved && Math.abs(dx) > 8) { grab.moved = true; canvas.setPointerCapture(grab.id); }
      if (grab.moved) { st.to = grab.a + dx / W * 3.4; start(); }
    } else if (e.pointerType === 'mouse') { const h = hit(e); canvas.style.cursor = h && (h.pop >= 0 || h.id !== ids[picked]) ? 'pointer' : 'grab'; }
  });
  const drop = e => {
    if (!grab) return;
    if (grab.moved) { const i = ((Math.round(-st.to / TAU * 4) % 4) + 4) % 4; pick(ids[i]); onPick(ids[i]); }
    else if (e.type === 'pointerup') {
      const h = hit(e);
      if (h?.pop >= 0) { if (!pops.has(h.pop)) { pops.set(h.pop, 0); start(); } }
      else if (h?.id && h.id !== ids[picked]) { pick(h.id); onPick(h.id); }
    }
    grab = null;
  };
  canvas.addEventListener('pointerup', drop); canvas.addEventListener('pointercancel', drop);
  const lean = e => { if (e.pointerType !== 'mouse') return; st.pxTo = e.clientX / innerWidth * 2 - 1; st.pyTo = e.clientY / innerHeight * 2 - 1; start(); };
  if (!lite) addEventListener('pointermove', lean);

  size();
  return {
    pick, canvas,
    still: () => { draw(); return canvas.toDataURL('image/png'); },
    stop: () => { visible = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', lean); renderer.dispose(); renderer.forceContextLoss(); canvas.remove(); }
  };
};
