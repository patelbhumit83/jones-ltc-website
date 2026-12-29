// Home page: packaging picker and 3D ring. The page reads fully without this file.
const box = document.querySelector('#ring');
if (box) {
  const $ = s => document.querySelector(s), hero = box.closest('.ringhero'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const items = {
    blister: ['Each dose sits in its own sealed bubble on one card.', 'Weekly blister card with a sealed bubble for each dose', 'Drag to turn. Tap bubbles to pop.'],
    multi: ['Doses grouped in packs by the time of day they are taken.', 'Strip of multi-dose packs marked morning, evening and bedtime, rising from its box'],
    bottles: ['Traditional prescription bottles, for those who prefer them.', 'Two amber prescription bottles with white caps'],
    unit: ['One dose in each sealed square, ready to tear off.', 'Sheet of single-dose squares with one torn off'],
  };
  let now = 'blister', ring = null, light = calm.matches || !!navigator.connection?.saveData;
  const show = (id, from3d) => {
    now = id; const [cap, alt, hint] = items[id];
    document.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === id));
    $('#cap').textContent = cap; $('#ring-hint').textContent = hint || 'Drag to turn.';
    $('#still').src = `assets/img/${id}.webp`; $('#still').alt = alt;
    if (!from3d) ring?.pick(id);
  };
  document.querySelectorAll('[data-p]').forEach(b => b.addEventListener('click', () => show(b.dataset.p)));
  const label = () => { $('#btn-light').textContent = ring ? 'Show still picture' : 'Show in 3D'; $('#ring-hint').hidden = !ring; hero.classList.toggle('live', !!ring); };
  const goLight = () => { light = true; const r = ring; ring = null; r?.stop(); label(); };
  const go3d = async () => {
    try {
      const { makeStage } = await import('./ring.js'); await document.fonts.load('700 40px Figtree');
      if (light || ring) return;
      ring = makeStage(box, { lite: matchMedia('(max-width:820px),(pointer:coarse)').matches, onPick: id => show(id, true) });
      ring.canvas.addEventListener('webglcontextlost', () => ring && goLight()); ring.pick(now, true);
    } catch { light = true; ring = null; box.querySelector('canvas')?.remove(); }
    label();
  };
  $('#btn-light').addEventListener('click', () => { if (ring) goLight(); else { light = false; go3d(); } });
  calm.addEventListener('change', () => { if (calm.matches) goLight(); });
  $('#btn-light').hidden = false; label();
  const seen = new IntersectionObserver(([e]) => { if (e.isIntersecting) { seen.disconnect(); if (!light) go3d(); } }); seen.observe(box);
  const sheet = $('#sheet'), wrap = sheet.parentElement;
  wrap.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm.matches || light) return; const r = wrap.getBoundingClientRect(); sheet.style.transform = `rotateX(${-((e.clientY - r.top) / r.height - .5) * 5}deg) rotateY(${((e.clientX - r.left) / r.width - .5) * 5}deg)`; });
  wrap.addEventListener('pointerleave', () => { sheet.style.transform = ''; });
}
