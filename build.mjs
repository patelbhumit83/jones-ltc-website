// Builds dist/ (six real pages) and preview/ (the same pages in one file, for a private preview).
import fs from 'node:fs'; import path from 'node:path'; import c from './src/site.config.mjs';
const root = path.dirname(new URL(import.meta.url).pathname), src = path.join(root, 'src');
const nav = [['index','Home'],['about','About'],['pharmacy','Pharmacy'],['services','Services'],['vaccination','Vaccination'],['partnership','Business Partnership']];
const svg = d => `<svg class="ar" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const fill = s => s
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
${c.draft ? '<aside class="draft" aria-label="Draft notice"><strong>Draft for owner review.</strong> Dashed labels mark facts still to be confirmed. Nothing on this site sends information yet. <button type="button" class="notes" aria-pressed="true">Show notes</button></aside>' : ''}
<header class="top">
  <div class="bar"><a class="brand" href="index.html">${logo('logo')}</a>
    <button class="menu" type="button" aria-expanded="false" aria-controls="nav"><span class="lines" aria-hidden="true"></span><span class="menu-t">Menu</span></button>
    <nav id="nav" aria-label="Main"><div class="navlogo">${logo('logo')}</div><ul>${nav.map(([i, l]) => `<li><a data-nav="${i}" href="${i}.html"${i === cur ? ' aria-current="page"' : ''}>${l}</a></li>`).join('')}</ul>
      <div class="navinfo"><p>{{address}}</p><p>Phone {{phone}}<br>Fax {{fax}}</p></div></nav><a class="btn callbtn" href="${c.phone.href}">Call ${c.phone.text}</a></div>
</header>`);
const footer = fill(`<footer class="foot"><div class="wrap footgrid">
  <div><span class="logotile">${logo('logo')}</span></div>
  <div><h2>Visit or call</h2><p>{{address}}</p><p>Phone {{phone}}<br>Fax {{fax}}</p><p>Hours: {{tbc:to be confirmed}}</p></div>
  <div><h2>Business inquiries</h2><p>${c.manager.name}, ${c.manager.role}<br>{{mphone}}<br>{{memail}}</p><p>For business only. Never send patient or prescription information by email.</p></div>
  <div><h2>Privacy notice</h2><p>{{tbc:Notice to be supplied and approved by the pharmacy}}</p><p>This website does not collect patient information.</p></div>
  </div>
  <div class="wrap legal"><p><strong>Prescriptions and delivery.</strong> Medication cannot be released unless we have a legally valid prescription and complete all required checks. Pickup and delivery are subject to confirmation and eligibility. Delivery to North Carolina addresses is not available.</p><p><strong>Medical emergency?</strong> Call 911. This website is not for urgent medical concerns.</p></div></footer>`);
const head = (t, d, extra = '') => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${t}</title>${extra}
<meta name="description" content="${d}">${c.draft ? '<meta name="robots" content="noindex,nofollow">' : ''}
<link rel="preload" href="assets/fonts/besley.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="assets/site.css"></head>`;
const cfg = `<script>window.SITE=${JSON.stringify({ inquiryEndpoint: c.inquiryEndpoint })}</script>`;
const tail = `${cfg}<script src="assets/site.js"></script><script type="module" src="assets/scene.js"></script><script type="module" src="assets/home.js"></script>`;
const out = d => { const p = path.join(root, d); fs.rmSync(p, { recursive: true, force: true }); fs.cpSync(path.join(src, 'assets'), path.join(p, 'assets'), { recursive: true }); return p; };
const dist = out('dist');
for (const p of pages) fs.writeFileSync(path.join(dist, p.id + '.html'), `${head(p.title, p.desc)}
<body>${header(p.id)}
<main id="main" tabindex="-1" class="page p-${p.id}">
${p.body}</main>
${footer}${tail}</body></html>`);
// Single-file preview: about.html -> #about, services.html#packaging -> #packaging
const hash = s => s.replace(/href="([a-z]+)\.html(?:#([\w-]+))?"/g, (m, p, h) => `href="#${h || (p === 'index' ? 'home' : p)}"`);
const ids = new Set(); for (const p of pages) for (const [, i] of p.body.matchAll(/\sid="([\w-]+)"/g)) { if (ids.has(i) || nav.some(n => n[0] === i)) throw Error('Duplicate id across pages: ' + i); ids.add(i); }
for (const p of pages) for (const [, pg, h] of (p.body).matchAll(/href="([a-z]+)\.html(?:#([\w-]+))?"/g)) if (!nav.some(n => n[0] === pg) || (h && !pages.find(x => x.id === pg).body.includes(`id="${h}"`))) throw Error(`${p.id}: broken link ${pg}#${h}`);
const prev = out('preview');
const keep = fs.existsSync(path.join(src, 'preview-form-restore.html')) ? fs.readFileSync(path.join(src, 'preview-form-restore.html'), 'utf8') : '';
fs.writeFileSync(path.join(prev, 'index.html'), `${head('Jones LTC Pharmacy redesign preview', 'Private draft', '\n<meta name="claude:search" content="Draft website for a local long-term care pharmacy, with six pages: Home, About, Pharmacy, Services, Vaccination and Business Partnership. Visitors turn 3D models of medication packaging on a pharmacy counter, open drawers for common requests, and fill in a partnership inquiry form that is not connected yet. Deep green, sage and white with bold Clarendon headings. Also: pharmacy site, website mockup, web prototype.">')}
<body data-preview>${hash(header('index'))}
<main id="main" tabindex="-1">${pages.map(p => `<div class="page p-${p.id}" id="${p.id === 'index' ? 'home' : p.id}" data-page="${p.id}" data-title="${p.title}"${p.id === 'index' ? '' : ' hidden'}>
${hash(p.body)}</div>`).join('\n')}</main>
${hash(footer)}${tail}${keep}</body></html>`);
console.log('Built', pages.length, 'pages');
