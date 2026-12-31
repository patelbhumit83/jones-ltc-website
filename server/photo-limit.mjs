// Limit: one patient (same first name, last name and date of birth) may upload at most 10 prescription photos
// in any rolling 5-minute period, counted across all submissions. This must run on the server.
import crypto from 'node:crypto';
export const MAX_PHOTOS = 10, WINDOW_MS = 5 * 60 * 1000;

// "José  O'Neil-Smith" and "jose oneil smith" are the same person here.
const clean = s => String(s ?? '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

export function normalizeDob(value) {
  const s = String(value ?? '').trim();
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/), y, mo, d;
  if (m) [, y, mo, d] = m; else if ((m = s.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/))) [, mo, d, y] = m; else return null;
  const t = new Date(Date.UTC(+y, mo - 1, +d));
  return t.getUTCFullYear() === +y && t.getUTCMonth() === mo - 1 && t.getUTCDate() === +d ? t.toISOString().slice(0, 10) : null;
}

// A keyed hash, so the limit store never holds a name or a date of birth.
export function patientKey({ firstName, lastName, dob }, secret) {
  if (!secret) throw Error('A secret is required');
  const parts = [clean(firstName), clean(lastName), normalizeDob(dob)];
  if (parts.some(p => !p)) return null;
  return crypto.createHmac('sha256', secret).update(parts.join('|')).digest('hex');
}

// store.update(key, fn) must run fn(entries) and save what it returns as ONE atomic step (a database transaction
// or row lock). Otherwise two submissions at the same moment could both pass. Entries: [{ at, photos }].
export function photoLimiter({ store, secret, now = Date.now }) {
  return async function reserve(patient, photos) {
    if (!Number.isInteger(photos) || photos < 1) return { ok: false, status: 400 };
    const key = patientKey(patient, secret);
    if (!key) return { ok: false, status: 400 };
    let answer;
    await store.update(key, entries => {
      const t = now(), live = entries.filter(e => t - e.at < WINDOW_MS), used = live.reduce((n, e) => n + e.photos, 0);
      if (used + photos <= MAX_PHOTOS) { answer = { ok: true, status: 200 }; return [...live, { at: t, photos }]; }
      let free = MAX_PHOTOS - used, wait = 0;
      for (const e of live) { free += e.photos; if (free >= photos) { wait = e.at + WINDOW_MS - t; break; } }
      answer = { ok: false, status: photos > MAX_PHOTOS ? 400 : 429, retryAfter: Math.ceil(wait / 1000) };
      return live;
    });
    return answer;
  };
}

// For tests and a single process only. A real deployment needs a shared database.
export function memoryStore() {
  const data = new Map();
  return { data, async update(key, fn) { const next = fn(data.get(key) ?? []); next.length ? data.set(key, next) : data.delete(key); } };
}
