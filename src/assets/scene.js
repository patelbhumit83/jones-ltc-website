// 3D medication packaging. Illustrations only: no real drug, label or patient is shown.
import * as T from './three.module.min.js';
const calm = matchMedia('(prefers-reduced-motion:reduce)');
const std = (color, o = {}) => new T.MeshStandardMaterial({ color, roughness: .5, ...o });
const clear = (color, opacity, o = {}) => new T.MeshPhysicalMaterial({ color, transparent: true, opacity, roughness: .08, clearcoat: 1, envMapIntensity: 1.6, depthWrite: false, ...o });
const M = {
  white: std('#ffffff'), card: std('#f7faf5', { roughness: .8 }), green: std('#2f6b3c'), forest: std('#123f2b', { roughness: .45 }), sage: std('#a9c4a4'), cream: std('#f2ead2'), amber: std('#e08a1e'),
  foil: std('#d5dcd6', { metalness: .85, roughness: .35 }), film: clear('#e6f3ea', .3, { side: T.DoubleSide }), dome: clear('#ffffff', .3), plastic: clear('#d8690a', .7, { side: T.DoubleSide }), glass: clear('#eafff3', .26, { side: T.DoubleSide }), liquid: clear('#cfeedd', .55),
};
const add = (g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; };
const slab = (w, h, d, r = .08) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 6 }); g.translate(0, 0, -d / 2); return g; };
const text = (w, h, draw, scale = 256) => { const c = document.createElement('canvas'); c.width = w * scale; c.height = h * scale; const x = c.getContext('2d'); x.scale(scale, scale);
  const fill = x.fillText.bind(x); x.fillText = (s, a, b) => { x.save(); x.translate(a, b); x.scale(.01, .01); x.font = big; fill(s, 0, 0); x.restore(); };
  let big; Object.defineProperty(x, 'size', { set: v => big = `700 ${v * 100}px Figtree,system-ui,sans-serif` }); draw(x); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return new T.MeshStandardMaterial({ map: t, transparent: true, roughness: .75 }); };
const capsule = new T.CapsuleGeometry(.075, .15, 6, 14), tablet = new T.CylinderGeometry(.115, .115, .06, 24);
const pill = (g, i, x, y, z, s = 1) => { const m = i % 3 === 0 ? add(g, capsule, i % 2 ? M.amber : M.green, x, y, z, 0, 0, .8 + i) : add(g, tablet, [M.white, M.cream, M.sage][i % 3], x, y, z, Math.PI / 2 - .3, i, 0); m.scale.setScalar(s); return m; };

const build = {
  bottle() {
    const g = new T.Group();
    add(g, new T.LatheGeometry([[0, -1.25], [.68, -1.25], [.74, -1.18], [.74, .82], [.7, .92], [.58, 1], [.58, 1.18]].map(p => new T.Vector2(...p)), 56), M.plastic).renderOrder = 3;
    for (let i = 0; i < 30; i++) { const a = i * 2.4, r = .12 + (i % 5) * .1; pill(g, i, Math.cos(a) * r, -1.1 + Math.floor(i / 5) * .16, Math.sin(a) * r, 1).rotation.set(i, i * 2, i * .7); }
    add(g, new T.CylinderGeometry(.75, .75, .46, 56), M.white, 0, 1.3);
    const rib = new T.BoxGeometry(.035, .38, .03); for (let i = 0; i < 44; i++) { const a = i / 44 * Math.PI * 2; add(g, rib, M.white, Math.sin(a) * .755, 1.28, Math.cos(a) * .755, 0, a); }
    add(g, new T.CylinderGeometry(.6, .6, .02, 48), M.sage, 0, 1.54);
    const lab = text(3, 1.25, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 3, 1.25); x.fillStyle = '#123f2b'; x.fillRect(0, 0, 3, .26); x.fillStyle = '#fff'; x.size = .15; x.fillText('Sample label', 1.02, .185); x.fillStyle = '#14231a'; x.size = .15; x.fillText('Your name here', 1.02, .5); x.fillStyle = '#b9c9b6'; [.62, .74, .86].forEach((y, i) => x.fillRect(1.02, y, [1, .8, .92][i], .055)); x.fillStyle = '#2f6b3c'; x.fillRect(1.02, 1.02, .5, .1); });
    add(g, new T.CylinderGeometry(.752, .752, 1.25, 56, 1, true, -2, 4), lab, 0, -.22).renderOrder = 4;
    return g;
  },
  bottles() {
    const g = new T.Group(); [-1.02, 0, 1.02].forEach((x, i) => { const b = build.bottle(); b.scale.setScalar(.62); b.position.set(x, .12, 0); b.rotation.y = (i - 1) * -.2; g.add(b); });
    add(g, new T.BoxGeometry(3.3, .06, 1.2), M.forest, 0, -.72); add(g, new T.BoxGeometry(3.3, .5, .05), M.forest, 0, -.5, .6); add(g, new T.BoxGeometry(3.3, .5, .05), M.forest, 0, -.5, -.6); add(g, new T.BoxGeometry(.05, .5, 1.2), M.forest, 1.64, -.5); add(g, new T.BoxGeometry(.05, .5, 1.2), M.forest, -1.64, -.5);
    return g;
  },
  blister() {
    const g = new T.Group(); add(g, slab(2.5, 3.5, .05, .12), M.card);
    add(g, new T.PlaneGeometry(2.5, 3.5), text(2.5, 3.5, x => { x.fillStyle = '#123f2b'; x.fillRect(.0, .0, 2.5, .42); x.fillStyle = '#fff'; x.size = .17; x.textAlign = 'center'; ['Morn', 'Noon', 'Eve', 'Bed'].forEach((t, i) => x.fillText(t, .68 + i * .49, .27)); x.fillStyle = '#123f2b'; x.size = .15; ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach((t, i) => x.fillText(t, .24, .72 + i * .42)); }), 0, 0, .027);
    const dome = new T.SphereGeometry(.185, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), hole = new T.CircleGeometry(.185, 28);
    for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) {
      const x = -.57 + c * .49, y = 1.08 - r * .42, used = r < 1 || (r === 1 && c < 2);
      add(g, hole, used ? M.sage : M.foil, x, y, .031);
      if (!used) pill(g, c * 2 + 1 + (c === 2 ? 1 : 0), x, y, .09, .9);
      const d = add(g, dome, M.dome, x, y, .03, Math.PI / 2); d.scale.y = used ? .35 : .85; d.renderOrder = 3;
    }
    add(g, slab(2.5, 3.5, .01, .12), M.foil, 0, 0, -.032); return g;
  },
  unit() {
    const g = new T.Group(), dome = new T.SphereGeometry(.24, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2);
    const back = text(.92, .92, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, .92, .92); x.fillStyle = '#123f2b'; x.size = .1; x.textAlign = 'center'; x.fillText('One dose', .46, .83); });
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const u = new T.Group(); add(u, slab(.92, .92, .03, .06), M.foil); add(u, new T.PlaneGeometry(.86, .86), back, 0, 0, .017);
      pill(u, 3 * ((r + c) % 2) + (r + c) % 2 + 1, 0, .06, .1, 1.35); const d = add(u, dome, M.dome, 0, .06, .018, Math.PI / 2); d.scale.y = .9; d.renderOrder = 3;
      u.position.set((c - 1) * .96, (1 - r) * .96, 0); if (r === 2 && c === 2) { u.position.x += .28; u.position.y -= .2; u.position.z += .35; u.rotation.set(.1, -.35, -.2); } g.add(u);
    } return g;
  },
  multi() {
    const g = new T.Group(), times = ['8 AM', '12 PM', '5 PM', '9 PM'];
    const at = y => Math.sin(y * 1.15) * .32;
    times.forEach((t, i) => {
      const y0 = 1.5 - i, u = new T.Group(), bend = geo => { const p = geo.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, p.getZ(k) + at(p.getY(k) + y0) - at(y0)); geo.computeVertexNormals(); return geo; };
      const film = add(u, bend(new T.PlaneGeometry(1.7, .97, 1, 12)), M.film); film.renderOrder = 3; add(u, bend(new T.PlaneGeometry(1.7, .97, 1, 12)), M.film, 0, 0, .2).renderOrder = 4;
      add(u, bend(new T.PlaneGeometry(1.7, .3, 1, 6).translate(0, .33, 0)), text(1.7, .3, x => { x.fillStyle = '#123f2b'; x.fillRect(0, 0, 1.7, .3); x.fillStyle = '#fff'; x.size = .18; x.fillText(t, .1, .21); }), 0, 0, .205).renderOrder = 5;
      const n = [4, 2, 3, 3][i]; for (let k = 0; k < n; k++) pill(u, i * 2 + k + 1, (k - (n - 1) / 2) * .36, -.16 + (k % 2) * .1, .1, 1.1);
      add(u, new T.BoxGeometry(1.7, .012, .2), M.sage, 0, -.49, .1 + at(y0 - .49) - at(y0));
      u.position.set(0, y0, at(y0)); g.add(u);
    }); return g;
  },
  vial() {
    const g = new T.Group(); const one = () => { const v = new T.Group();
      add(v, new T.LatheGeometry([[0, -1.1], [.6, -1.1], [.66, -1.03], [.66, .45], [.6, .62], [.34, .82], [.32, 1.02]].map(p => new T.Vector2(...p)), 56), M.glass).renderOrder = 4;
      add(v, new T.CylinderGeometry(.6, .6, 1.05, 48), M.liquid, 0, -.53).renderOrder = 2;
      add(v, new T.CylinderGeometry(.42, .42, .26, 48), M.foil, 0, 1.12); add(v, new T.CylinderGeometry(.44, .44, .12, 48), M.green, 0, 1.31);
      add(v, new T.CylinderGeometry(.668, .668, .8, 48, 1, true, -1.7, 3.4), text(2.27, .8, x => { x.fillStyle = '#fff'; x.fillRect(0, 0, 2.27, .8); x.fillStyle = '#2f6b3c'; x.fillRect(0, .62, 2.27, .18); x.fillStyle = '#14231a'; x.size = .17; x.fillText('Sample', .82, .34); x.fillStyle = '#b9c9b6'; x.fillRect(.82, .44, .6, .05); }), 0, -.36).renderOrder = 5; return v; };
    const a = one(), b = one(); a.position.set(-.6, .1, .35); b.scale.setScalar(.8); b.position.set(.78, -.13, -.5); b.rotation.y = -.3; g.add(a, b); return g;
  },
};
const pose = { bottle: [.1, -.35], bottles: [.32, -.35], blister: [-.12, -.5], unit: [-.2, -.42], multi: [-.05, -.55], vial: [.12, -.2] };

function studio(renderer) { // soft white boxes for reflections
  const s = new T.Scene(); s.background = new T.Color('#5d7466'); const b = (x, y, z, w, h, d, i) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: new T.Color(i, i, i) })); m.position.set(x, y, z); s.add(m); };
  b(0, 9, 0, 10, .2, 10, 5); b(-9, 2, 3, .2, 9, 5, 4); b(9, 1, 1, .2, 6, 3, 2.4); b(1, 1, 10, 5, 5, .2, 1.4);
  const g = new T.PMREMGenerator(renderer), t = g.fromScene(s, .03).texture; g.dispose(); return t;
}
const freeze = new Set(Object.values(M));
function dispose(o) { o.traverse(m => { if (m.isMesh && !freeze.has(m.material)) { m.material.map?.dispose(); m.material.dispose(); } }); }

function stage(el) {
  let renderer; try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch { el.classList.add('nogl'); return; }
  el.append(renderer.domElement); renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  const scene = new T.Scene(); scene.environment = studio(renderer);
  const sun = new T.DirectionalLight('#fff8ea', 2.4); sun.position.set(-3, 5, 5); scene.add(sun);
  const cam = new T.PerspectiveCamera(28, 1, .1, 60), pivot = new T.Group(); scene.add(pivot);
  let model, size, yaw = 0, goal = 0, px = 0, py = 0, on = false, raf = 0, drag = null, t0 = 0;
  const load = () => {
    if (model) { pivot.remove(model); dispose(model); }
    const k = el.dataset.scene; model = build[k](); const box = new T.Box3().setFromObject(model); size = box.getSize(new T.Vector3()); model.position.sub(box.getCenter(new T.Vector3())); pivot.add(model);
    pivot.userData.p = pose[k]; yaw = calm.matches ? 0 : -.7; goal = 0; fit(); wake();
  };
  const fit = () => {
    const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false);
    cam.aspect = w / h; const half = Math.tan(cam.fov * Math.PI / 360), wide = Math.max(size.x, size.z * .8) * 1.06; cam.position.z = Math.max(size.y * 1.16 / 2 / half, wide * 1.1 / 2 / half / cam.aspect) + size.z / 2 + .2; cam.updateProjectionMatrix(); wake();
  };
  const frame = t => {
    raf = 0; if (!on) return; const [bx, by] = pivot.userData.p, idle = calm.matches ? 0 : 1;
    yaw += (goal - yaw) * (idle ? .08 : 1); pivot.rotation.y = by + yaw + (drag ? 0 : idle * (Math.sin((t - t0) / 2600) * .16 + px * .25)); pivot.rotation.x = bx + idle * py * .12; pivot.position.y = idle * Math.sin(t / 1500) * .035;
    renderer.render(scene, cam); if (idle || Math.abs(goal - yaw) > .001) raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (!raf && on) raf = requestAnimationFrame(frame); };
  el.addEventListener('scene', load); el.addEventListener('turn', e => { goal += e.detail * Math.PI / 4; wake(); });
  if ('interactive' in el.dataset) {
    el.addEventListener('pointerdown', e => { drag = { x: e.clientX, g: goal }; el.setPointerCapture(e.pointerId); });
    el.addEventListener('pointermove', e => { if (drag) { goal = drag.g + (e.clientX - drag.x) * .011; wake(); } });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => drag = null);
  } else el.closest('section').addEventListener('pointermove', e => { px = e.clientX / innerWidth - .5; py = e.clientY / innerHeight - .5; });
  new ResizeObserver(fit).observe(el);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) { t0 ||= performance.now(); wake(); } }).observe(el);
  calm.addEventListener('change', wake); document.fonts?.ready.then(load); load();
}
// Start each stage the first time it nears the screen
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); stage(e.target); } }), { rootMargin: '300px' });
document.querySelectorAll('.stage').forEach(s => io.observe(s));
