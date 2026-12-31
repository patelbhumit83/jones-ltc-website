// Builds dist/ (six real pages) and preview/ (the same pages in one file, for a private preview).
import fs from 'node:fs'; import path from 'node:path'; import c from './src/site.config.mjs'; import { forms, render } from './src/forms.mjs';
const root = path.dirname(new URL(import.meta.url).pathname), src = path.join(root, 'src');
const nav = [['index','Home'],['about','About'],['pharmacy','Pharmacy'],['services','Services'],['vaccination','Vaccination'],['partnership','Business Partnership']];
const svg = d => `<svg class="ar" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const place = encodeURIComponent(c.address), directions = `https://www.google.com/maps/dir/?api=1&destination=${place}`;
const hours = `${c.hours.days}, ${c.hours.time}`, F = forms(c);
const coverage = c.ncDelivery
  ? 'We deliver in Virginia and North Carolina, subject to confirmed service areas and applicable authorization.'
  : `We deliver in Virginia, subject to confirmed service areas. We do not deliver to North Carolina addresses at this time.${c.draft ? ' {{tbc:North Carolina coverage appears here once its authorization is confirmed}}' : ''}`;
const links = Object.entries(c.social).filter(([, u]) => /^https:\/\//.test(u));
const social = links.length ? `<ul class="social">${links.map(([n, u]) => `<li><a href="${u}" rel="noopener">${n}</a></li>`).join('')}</ul>` : c.draft ? '<p>{{tbc:Social media links, from the owner}}</p>' : '';
const fill = s => s
  .replace(/\{\{form:(\w+)(?: (h\d))?\}\}/g, (m, id, tag) => render(id, F[id], c, tag))
  .replaceAll('{{coverage}}', coverage).replaceAll('{{hours}}', hours).replaceAll('{{social}}', social)
  .replaceAll('{{directions}}', `<a class="btn ghost" href="${directions}" target="_blank" rel="noopener">Get Directions</a>`)
  .replaceAll('{{arrow}}', svg('M3 10h13M11 4.5 16.5 10 11 15.5')).replaceAll('{{back}}', svg('M17 10H4M9 4.5 3.5 10 9 15.5'))
  .replace(/\{\{tbc:(.*?)\}\}/g, '<span class="tbc">$1</span>')
  .replaceAll('{{phone}}', `<a href="${c.phone.href}">${c.phone.text}</a>`)
  .replaceAll('{{phonebtn}}', `<a class="btn" href="${c.phone.href}">Call ${c.phone.text}</a>`)
  .replaceAll('{{fax}}', c.fax).replaceAll('{{address}}', c.address)
  .replaceAll('{{mphone}}', `<a href="${c.manager.phone.href}">${c.manager.phone.text}</a>`)
  .replaceAll('{{memail}}', `<a href="mailto:${c.manager.email}">${c.manager.email}</a>`);
const pages = nav.map(([id, label]) => {
  const raw = fs.readFileSync(path.join(src, 'pages', id + '.html'), 'utf8');
  const [, title, desc, body] = raw.match(/^<!--\s*title:(.*?)\n\s*description:(.*?)\s*-->\n([\s\S]*)$/);
  return { id, label, title: title.trim(), desc: desc.trim(), body: fill(body) };
});
const logo = cls => `<img class="${cls}" src="assets/jones-ltc-logo.png" width="276" height="223" alt="Jones LTC Pharmacy, established 1996">`;
const header = cur => fill(`<a class="skip" href="#main">Skip to main content</a>
${c.draft ? '<aside class="draft" aria-label="Draft notice"><strong>Draft for owner review.</strong> Dashed labels mark facts still to be confirmed. Forms on this site do not send anything yet. <button type="button" class="notes" aria-pressed="true">Show notes</button></aside>' : ''}
<div class="hoursbar"><p><strong>Open {{hours}}.</strong> Phone lines stay open after hours, including for emergency medication needs.</p><a href="${directions}" target="_blank" rel="noopener">Get Directions</a></div>
<header class="top">
  <div class="bar"><a class="brand" href="index.html">${logo('logo')}</a>
    <button class="menu" type="button" aria-expanded="false" aria-controls="nav"><span class="lines" aria-hidden="true"></span><span class="menu-t">Menu</span></button>
    <nav id="nav" aria-label="Main"><div class="navlogo">${logo('logo')}</div><ul>${nav.map(([i, l]) => `<li><a data-nav="${i}" href="${i}.html"${i === cur ? ' aria-current="page"' : ''}>${l}</a></li>`).join('')}<li><a data-nav="contact" href="#contact-us">Contact Us</a></li></ul>
      <div class="navinfo"><p>{{address}}</p><p>Phone {{phone}}<br>Fax {{fax}}</p><p>{{hours}}</p></div></nav><a class="btn callbtn" href="${c.phone.href}">Call ${c.phone.text}</a></div>
</header>`);
// Pages with patient forms load Google's map only on request, so no outside service runs beside them by default.
const contact = id => fill(`<section class="band contactus" id="contact-us" aria-labelledby="contact-us-h"><div class="wrap cu">
  <div class="cu-info"><h2 id="contact-us-h">Contact Us</h2>
    <dl class="opts"><div><dt>Visit</dt><dd>${c.name}<br>{{address}}</dd></div><div><dt>Phone</dt><dd>{{phone}}</dd></div><div><dt>Fax</dt><dd>{{fax}}</dd></div>
      <div><dt>Hours</dt><dd>${c.hours.days}: ${c.hours.time}<br>Phone lines remain open after hours. We also assist with emergency medication needs beyond regular operating hours.</dd></div>
      <div><dt>Business</dt><dd><strong>${c.manager.name}</strong><br>${c.manager.role}<br>{{mphone}}<br>{{memail}}<br><span class="fine">Business only. Never send patient or prescription information by email.</span></dd></div>
      <div><dt>Follow us</dt><dd>{{social}}</dd></div></dl>
    <div class="actions"><a class="btn" href="${directions}" target="_blank" rel="noopener">Get Directions</a><a class="btn ghost" href="${c.phone.href}">Call ${c.phone.text}</a></div></div>
  <div class="map" data-map="https://www.google.com/maps?q=${place}&amp;output=embed"${['pharmacy', 'vaccination'].includes(id) ? ' data-ask' : ''}><div class="mapcard"><strong>${c.name}</strong><p>{{address}}</p><button type="button" class="btn showmap" hidden>Show Google map</button><p><a href="https://www.google.com/maps/search/?api=1&amp;query=${place}" target="_blank" rel="noopener">Open in Google Maps</a></p></div></div>
</div></section>`);
const footer = fill(`<footer class="foot"><div class="wrap footgrid">
  <div><span class="logotile">${logo('logo')}</span></div>
  <div><h2>${c.name}</h2><p>Your health. Our priority.</p><p>{{address}}<br>Phone {{phone}}<br>Fax {{fax}}</p></div>
  <div><h2>Hours</h2><p>{{hours}}</p><p>Phone lines remain open after hours, including for emergency medication needs.</p></div>
  <div><h2>Privacy notice</h2><p>{{tbc:Notice to be supplied and approved by the pharmacy}}</p>${c.endpoints.patient ? '' : '<p>Patient forms on this website do not send or store information yet.</p>'}</div>
  </div>
  <div class="wrap legal"><p><strong>Prescriptions and delivery.</strong> Medication cannot be released unless we have a legally valid prescription and complete all required checks. Pickup and delivery are subject to confirmation and eligibility. {{coverage}}</p><p><strong>Medical emergency?</strong> Call 911. This website is not for urgent medical concerns.</p></div></footer>`);
const head = (t, d, extra = '') => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}</title>${extra}
<meta name="description" content="${d}">${c.draft ? '<meta name="robots" content="noindex,nofollow">' : ''}
<link rel="preload" href="assets/fonts/besley.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="assets/site.css"></head>`;
const cfg = `<script>window.SITE=${JSON.stringify({ endpoints: c.endpoints, phone: c.phone.text, manager: { phone: c.manager.phone.text, email: c.manager.email } })}</script>`;
const tail = `${cfg}<script src="assets/site.js"></script><script type="module" src="assets/scene.js"></script><script type="module" src="assets/home.js"></script>`;
const out = d => { const p = path.join(root, d); fs.rmSync(p, { recursive: true, force: true }); fs.cpSync(path.join(src, 'assets'), path.join(p, 'assets'), { recursive: true }); return p; };
const dist = out('dist');
for (const p of pages) fs.writeFileSync(path.join(dist, p.id + '.html'), `${head(p.title, p.desc)}
<body>${header(p.id)}
<main id="main" tabindex="-1" class="page p-${p.id}">
${p.body}${contact(p.id)}</main>
${footer}${tail}</body></html>`);
// Single-file preview: about.html -> #about, services.html#packaging -> #packaging
const hash = s => s.replace(/href="([a-z]+)\.html(?:#([\w-]+))?"/g, (m, p, h) => `href="#${h || (p === 'index' ? 'home' : p)}"`);
const ids = new Set(); for (const p of pages) for (const [, i] of p.body.matchAll(/\sid="([\w-]+)"/g)) { if (ids.has(i) || nav.some(n => n[0] === i)) throw Error('Duplicate id across pages: ' + i); ids.add(i); }
for (const p of pages) for (const [, pg, h] of (p.body).matchAll(/href="([a-z]+)\.html(?:#([\w-]+))?"/g)) if (!nav.some(n => n[0] === pg) || (h && !pages.find(x => x.id === pg).body.includes(`id="${h}"`))) throw Error(`${p.id}: broken link ${pg}#${h}`);
const prev = out('preview');
const keep = fs.existsSync(path.join(src, 'preview-form-restore.html')) ? fs.readFileSync(path.join(src, 'preview-form-restore.html'), 'utf8') : '';
fs.writeFileSync(path.join(prev, 'index.html'), `${head('Jones LTC Pharmacy corrected preview', 'Private draft', '\n<meta name="claude:search" content="Draft website for a local long-term care pharmacy, with six pages: Home, About, Pharmacy, Services, Vaccination and Business Partnership. Visitors turn 3D models of medication packaging on a pharmacy counter, open drawers for common requests, and try prescription, transfer, vaccination and partnership request forms that are not connected yet. Deep green, sage and white with bold Clarendon headings. Also: pharmacy site, website mockup, web prototype.">')}
<body data-preview>${hash(header('index'))}
<main id="main" tabindex="-1">${pages.map(p => `<div class="page p-${p.id}" id="${p.id === 'index' ? 'home' : p.id}" data-page="${p.id}" data-title="${p.title}"${p.id === 'index' ? '' : ' hidden'}>
${hash(p.body)}</div>`).join('\n')}${contact('preview')}</main>
${hash(footer)}${tail}${keep}</body></html>`);
console.log('Built', pages.length, 'pages');
