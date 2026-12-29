(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)');

  // Menu
  const menu = $('.menu'), nav = $('#nav');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); $('.menu-t').textContent = open ? 'Close' : 'Menu'; };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('focusin', e => { if (nav.classList.contains('open') && !e.target.closest('.bar')) setMenu(false); });

  // Review notes on or off
  const notes = $('.notes');
  notes?.addEventListener('click', () => { const on = notes.getAttribute('aria-pressed') !== 'true'; notes.setAttribute('aria-pressed', on); document.body.classList.toggle('no-notes', !on); });

  // Tilt for the contact card and link cards, mouse only
  if (matchMedia('(hover:hover)').matches) for (const el of $$('.card3d,.svc>a,.window,.cdc a')) {
    el.addEventListener('pointermove', e => { if (calm.matches) return; const b = el.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5; el.style.setProperty('--ry', `${x * 9}deg`); el.style.setProperty('--rx', `${-y * 7}deg`); });
    el.addEventListener('pointerleave', () => { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); });
  }

  // Packaging comparison
  const packs = [
    ['unit', 'Unit-dose packs', 'Each dose is sealed on its own.', 'Nurses and staff who give one dose at a time.'],
    ['multi', 'Multi-dose packs', 'Medications taken at the same time are sealed together, organized by administration time.', 'People who take several medications through the day.'],
    ['bottle', 'Traditional bottles', 'The familiar prescription bottle with a cap and label.', 'People who prefer to manage their own bottles.'],
    ['bottles', 'Bottle packs', 'Medication supplied as a set of bottles.', 'Ask us whether this suits your prescription.', 'Exact format to be confirmed by the pharmacy'],
    ['blister', 'Blister or bubble packs', 'Doses sit in a card of clear bubbles. Push one out when it is due.', 'Seeing at a glance which doses have been taken.'],
  ];
  const box = $('.choices');
  if (box) {
    const stage = $('[data-interactive]'), info = $('.about-pack');
    box.innerHTML = packs.map(([k, n]) => `<button type="button" id="pack-${k}" data-k="${k}">${n}</button>`).join('');
    const pick = k => {
      const [, n, what, fit, tbc] = packs.find(p => p[0] === k);
      $$('button', box).forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
      info.innerHTML = `<h3>${n}</h3><dl><dt>What it is</dt><dd>${what}</dd><dt>Often suits</dt><dd>${fit}</dd></dl>${tbc ? `<span class="tbc">${tbc}</span>` : ''}`;
      stage.dataset.scene = k; stage.setAttribute('aria-label', `3D illustration: ${n}`); stage.dispatchEvent(new CustomEvent('scene'));
    };
    box.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(b.dataset.k); });
    $$('[data-turn]').forEach(b => b.addEventListener('click', () => stage.dispatchEvent(new CustomEvent('turn', { detail: +b.dataset.turn }))));
    pick('multi');
  }

  // Business inquiry form
  const form = $('#inquiry');
  if (form) {
    const endpoint = (window.SITE || {}).inquiryEndpoint, errors = $('.errors', form), result = $('.result', form), send = $('[type=submit]', form);
    if (endpoint) $('.offline', form)?.remove();
    const label = f => form.querySelector(`label[for="${f.id}"]`).textContent.replace(' *', '');
    const problem = f => {
      const v = f.value.trim();
      if (f.required && !v) return `${label(f)} is required.`;
      if (f.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter an email address like name@example.com.';
      if (f.type === 'tel' && v) { const d = v.replace(/\D/g, '').length; if (d < 10 || d > 15) return 'Enter a phone number with at least 10 digits.'; }
      return '';
    };
    const fields = $$('input,select,textarea', form);
    const mark = f => {
      const m = problem(f), id = f.id + '-e', hint = f.id === 'f-msg' ? 'f-msg-h ' : ''; $('#' + id)?.remove();
      if (m) { f.setAttribute('aria-invalid', 'true'); f.setAttribute('aria-describedby', hint + id); const p = document.createElement('p'); p.className = 'err'; p.id = id; p.textContent = m; f.after(p); }
      else { f.removeAttribute('aria-invalid'); hint ? f.setAttribute('aria-describedby', hint.trim()) : f.removeAttribute('aria-describedby'); }
      return m;
    };
    fields.forEach(f => f.addEventListener('input', () => { if (f.getAttribute('aria-invalid')) mark(f); }));
    form.addEventListener('submit', async e => {
      e.preventDefault(); result.textContent = ''; result.className = 'result';
      const bad = fields.map(f => [f, mark(f)]).filter(x => x[1]);
      errors.hidden = !bad.length;
      if (bad.length) { errors.innerHTML = `<strong>Please fix ${bad.length === 1 ? 'this' : `these ${bad.length} things`}:</strong><ul>${bad.map(([f, m]) => `<li><a href="#${f.id}" data-f="${f.id}">${m}</a></li>`).join('')}</ul>`; errors.focus(); return; }
      if (!endpoint) { result.textContent = 'Your entries look complete, but nothing was sent because this form is not connected yet. Please call (774) 578-9459 or email gunjan.jonesltc@gmail.com.'; result.focus(); return; }
      send.disabled = true;
      try {
        const r = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
        if (!r.ok) throw Error(r.status);
        form.reset(); result.classList.add('ok'); result.textContent = 'Thank you for your interest in Jones LTC Pharmacy. Our team will contact you as soon as possible.';
      } catch { result.textContent = 'Your inquiry could not be sent. Your entries are still here. Please try again, or call (774) 578-9459.'; }
      send.disabled = false; result.focus();
    });
    errors.addEventListener('click', e => { const a = e.target.closest('[data-f]'); if (a) { e.preventDefault(); $('#' + a.dataset.f).focus(); } });
  }

  // Single-file preview only: show one page at a time from the address hash
  if ('preview' in document.body.dataset) {
    const pages = $$('[data-page]');
    const show = first => {
      const id = decodeURIComponent(location.hash.slice(1)), t = id ? document.getElementById(id) : null;
      if (id === 'main') return;
      const page = t?.closest('[data-page]') || pages[0];
      pages.forEach(p => p.hidden = p !== page);
      $$('[data-nav]').forEach(a => a.dataset.nav === page.dataset.page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
      document.title = page.dataset.title;
      if (t && t !== page) t.scrollIntoView(); else { scrollTo(0, 0); if (!first) { const h = $('h1', page); h.tabIndex = -1; h.focus({ preventScroll: true }); } }
    };
    addEventListener('hashchange', () => show()); show(true);
    // A click on the current hash fires no hashchange
    document.addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && !a.dataset.f && a.getAttribute('href') === location.hash) { e.preventDefault(); show(); } });
  }
})();
