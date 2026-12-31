(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)');

  // Menu
  const menu = $('.menu'), nav = $('#nav');
  const setMenu = open => { nav.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); document.body.classList.toggle('menu-open', open); $('.menu-t').textContent = open ? 'Close' : 'Menu'; };
  menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });
  nav.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('focusin', e => { if (nav.classList.contains('open') && !e.target.closest('.bar')) setMenu(false); });

  // Review notes on or off
  const notes = $('.notes');
  notes?.addEventListener('click', () => { const on = notes.getAttribute('aria-pressed') !== 'true'; notes.setAttribute('aria-pressed', on); document.body.classList.toggle('no-notes', !on); });

  // The business card leans toward the mouse and eases back. Decorative, so mouse only.
  const card = $('.card3d');
  if (card && matchMedia('(hover:hover) and (pointer:fine)').matches) {
    const face = card.firstElementChild, to = [0, 0], at = [0, 0]; let raf = 0;
    const step = () => { raf = 0; for (const i of [0, 1]) at[i] += (to[i] - at[i]) * .14; face.style.transform = `rotateX(${at[0]}deg) rotateY(${at[1]}deg)`; if (Math.abs(to[0] - at[0]) + Math.abs(to[1] - at[1]) > .02) go(); };
    const go = () => { raf ||= requestAnimationFrame(step); };
    card.addEventListener('pointermove', e => { if (calm.matches) return; const b = card.getBoundingClientRect(); to[0] = -((e.clientY - b.top) / b.height - .5) * 8; to[1] = ((e.clientX - b.left) / b.width - .5) * 11; go(); });
    card.addEventListener('pointerleave', () => { to[0] = to[1] = 0; go(); });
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

  // Tabs. A link to a panel, such as pharmacy.html#transfer, opens its tab.
  $$('.tabs').forEach(box => {
    const tabs = $$('[role=tab]', box), panel = t => document.getElementById(t.getAttribute('aria-controls'));
    const pick = t => tabs.forEach(x => { const on = x === t; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; panel(x).hidden = !on; });
    const from = id => { const t = tabs.find(x => x.getAttribute('aria-controls') === id); if (t) pick(t); return t; };
    const user = t => { pick(t); try { history.replaceState(null, '', '#' + t.getAttribute('aria-controls')); } catch { /* not allowed in some embeds */ } };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => user(t));
      t.addEventListener('keydown', e => { const n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key]; if (n === undefined) return; e.preventDefault(); const to = tabs[(n + tabs.length) % tabs.length]; user(to); to.focus(); });
    });
    pick(tabs[0]);
    if (from(location.hash.slice(1))) panel(tabs.find(t => t.getAttribute('aria-selected') === 'true')).scrollIntoView();
    addEventListener('hashchange', () => from(location.hash.slice(1)));
    document.addEventListener('click', e => { const a = e.target.closest('a[href*="#"]'); if (a) from(a.hash.slice(1)); }, true);
  });

  // Google map in Contact Us. The address card stays behind it if the map cannot load.
  const map = $('.map');
  if (map) {
    const button = $('.showmap', map);
    const load = () => { const f = document.createElement('iframe'); f.src = map.dataset.map; f.title = 'Google map showing Jones LTC Pharmacy'; f.referrerPolicy = 'no-referrer'; f.loading = 'lazy'; map.append(f); };
    if ('preview' in document.body.dataset) button.insertAdjacentHTML('afterend', '<p>The live map shows on the website, not in this preview.</p>');
    else if ('ask' in map.dataset) { button.hidden = false; button.addEventListener('click', () => { button.hidden = true; load(); }); }
    else load();
  }

  // Forms. Checks here are for convenience; the server must repeat them all.
  const MAX_PHOTOS = 10, MAX_BYTES = 10 * 1024 * 1024, site = window.SITE;
  const localDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  $$('[data-form]').forEach(form => {
    const patient = form.dataset.kind === 'patient', endpoint = site.endpoints[form.dataset.kind];
    const errors = $('.errors', form), result = $('.result', form), send = $('[type=submit]', form), rows = $$('.row[data-label]', form);
    const help = patient ? `call ${site.phone}` : `call ${site.manager.phone} or email ${site.manager.email}`;
    const shots = []; // { file, url }
    send.disabled = false;

    const problem = row => {
      if (row.hidden) return '';
      const name = row.dataset.label;
      if ('photos' in row.dataset) return shots.length ? '' : 'Add at least one photo of the prescription.';
      if ($('.meds', row)) return $$('input', row).some(i => i.value.trim()) ? '' : 'Enter at least one medication.';
      const f = $('input,select,textarea', row);
      if (f.type === 'radio') return $('input:checked', row) ? '' : `Choose an option for “${name}”.`;
      if (f.type === 'checkbox') return f.checked ? '' : `Tick the box under “${name}” to continue.`;
      const v = f.value.trim();
      if (f.validity.badInput) return `${name}: enter a complete ${f.type}.`;
      if (!v) return f.required ? `${name} is required.` : '';
      if (f.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter an email address like name@example.com.';
      if (f.type === 'tel') { const d = v.replace(/\D/g, '').length; if (d < 10 || d > 15) return `${name}: enter at least 10 digits.`; }
      if (f.dataset.rule === 'zip' && !/^\d{5}(-\d{4})?$/.test(v)) return 'Enter a 5-digit ZIP code.';
      if (f.dataset.rule === 'past' && (v > localDay(new Date()) || v < '1900-01-01')) return `${name}: enter a date in the past.`;
      if (f.dataset.rule === 'future' && v < localDay(new Date())) return `${name}: choose today or a later date.`;
      return '';
    };
    const control = row => $('photos' in row.dataset ? 'input[multiple]' : 'input,select,textarea', row);
    const mark = row => {
      const m = problem(row), f = control(row), id = f.id + '-e', hint = $('.hint', row)?.id || '';
      $('.err', row)?.remove(); row.toggleAttribute('data-bad', !!m);
      if (m) { f.setAttribute('aria-invalid', 'true'); const p = document.createElement('p'); p.className = 'err'; p.id = id; p.textContent = m; $('.cell', row).append(p); } else f.removeAttribute('aria-invalid');
      const d = [hint, m && id].filter(Boolean).join(' '); d ? f.setAttribute('aria-describedby', d) : f.removeAttribute('aria-describedby');
      return m;
    };
    const recheck = e => { const r = e.target.closest('.row'); if (r?.hasAttribute('data-bad')) mark(r); };
    form.addEventListener('input', recheck); form.addEventListener('change', recheck);

    // The address is asked for only when delivery is chosen
    const home = $$('[data-home]', form);
    const address = () => { const on = !!$('input[name=delivery]:checked', form) && !$('input[name=delivery][value^=Pickup]', form).checked; home.forEach(r => { r.hidden = !on; control(r).disabled = !on; if (!on) mark(r); }); };
    if (home.length) { form.addEventListener('change', e => { if (e.target.name === 'delivery') address(); }); address(); }

    // Several medications
    const meds = $('.meds', form);
    if (meds) $('.more', form).addEventListener('click', () => {
      const n = meds.children.length + 1; if (n > 20) return;
      const i = meds.firstElementChild.cloneNode(); i.id = `${form.dataset.form}-med${n}`; i.value = ''; i.required = false; i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); i.setAttribute('aria-label', `Medication ${n}`); meds.append(i); i.focus();
    });

    // Prescription photos stay in this browser tab until the form is sent
    const photoRow = $('[data-photos]', form), clearShots = () => { shots.splice(0).forEach(s => URL.revokeObjectURL(s.url)); draw(); };
    const draw = note => {
      if (!photoRow) return;
      $('.shots', photoRow).replaceChildren(...shots.map((s, i) => {
        const li = document.createElement('li'), pic = document.createElement(s.file.type === 'application/pdf' ? 'span' : 'img'), rm = document.createElement('button');
        if (pic.tagName === 'IMG') { pic.src = s.url; pic.alt = `Prescription photo ${i + 1}`; } else { pic.className = 'pdf'; pic.textContent = 'PDF'; }
        rm.type = 'button'; rm.textContent = 'Remove'; rm.setAttribute('aria-label', `Remove photo ${i + 1}`);
        rm.addEventListener('click', () => { URL.revokeObjectURL(s.url); shots.splice(i, 1); draw(); $('input[multiple]', photoRow).focus(); });
        li.append(pic, rm); return li;
      }));
      $('.shotcount', photoRow).textContent = [note, shots.length ? `${shots.length} of ${MAX_PHOTOS} photos added.` : ''].filter(Boolean).join(' ');
      if (photoRow.hasAttribute('data-bad')) mark(photoRow);
    };
    if (photoRow) $$('input[type=file]', photoRow).forEach(input => input.addEventListener('change', () => {
      const notes = new Set();
      for (const file of input.files) {
        if (!/^(image\/(jpeg|png)|application\/pdf)$/.test(file.type)) notes.add('Only JPG, PNG and PDF files can be added.');
        else if (file.size > MAX_BYTES) notes.add('Each file must be 10 MB or smaller.');
        else if (shots.length >= MAX_PHOTOS) notes.add(`You can add up to ${MAX_PHOTOS} photos.`);
        else shots.push({ file, url: URL.createObjectURL(file) });
      }
      input.value = ''; draw([...notes].join(' '));
    }));

    const say = (text, ok) => { result.className = ok ? 'result ok' : 'result'; result.textContent = text; result.focus(); };
    form.addEventListener('submit', async e => {
      e.preventDefault(); result.textContent = ''; result.className = 'result';
      const bad = rows.map(r => [control(r).id, mark(r)]).filter(x => x[1]);
      errors.hidden = !bad.length;
      if (bad.length) { errors.innerHTML = `<strong>Please fix ${bad.length === 1 ? 'this' : `these ${bad.length} things`}:</strong><ul>${bad.map(([id, m]) => `<li><a href="#${id}" data-f="${id}">${m}</a></li>`).join('')}</ul>`; errors.focus(); return; }
      if (!endpoint) return say(`Your form is complete, but nothing was sent because this form is not open yet. Please ${help}.`);
      send.disabled = true;
      try {
        const body = new FormData(form); body.set('request', form.dataset.form); shots.forEach(s => body.append('photos', s.file));
        const r = await fetch(endpoint, { method: 'POST', body, credentials: 'omit', referrerPolicy: 'no-referrer' });
        if (r.status === 429) say(`You have reached the limit of ${MAX_PHOTOS} prescription photos in 5 minutes. Please wait 5 minutes and try again, or call the pharmacy at ${site.phone}.`);
        else if (!r.ok) throw Error(r.status);
        else { const { reference } = await r.json().catch(() => ({})); form.reset(); clearShots(); if (home.length) address(); if (meds) while (meds.children.length > 1) meds.lastElementChild.remove(); say(form.dataset.done + (reference ? ` Your reference number is ${reference}.` : ''), true); }
      } catch { say(`Your request could not be sent. Your entries are still here. Please try again, or ${help}.`); }
      send.disabled = false;
    });
    errors.addEventListener('click', e => { const a = e.target.closest('[data-f]'); if (a) { e.preventDefault(); document.getElementById(a.dataset.f).focus(); } });
  });

  // Single-file preview only: show one page at a time from the address hash
  if ('preview' in document.body.dataset) {
    const pages = $$('[data-page]');
    const show = first => {
      const id = decodeURIComponent(location.hash.slice(1)), t = id ? document.getElementById(id) : null;
      if (id === 'main') return;
      if (id === 'contact-us') { t.scrollIntoView(); return; }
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
