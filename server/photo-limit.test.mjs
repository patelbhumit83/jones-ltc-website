import test from 'node:test'; import assert from 'node:assert/strict';
import { photoLimiter, memoryStore, patientKey, WINDOW_MS } from './photo-limit.mjs';
const ann = { firstName: 'Ann', lastName: 'Example', dob: '1950-02-03' };
const setup = () => { const c = { t: 1e6 }, store = memoryStore(); return { c, store, reserve: photoLimiter({ store, secret: 's', now: () => c.t }) }; };

test('counts photos across submissions, not forms', async () => {
  const { reserve } = setup();
  assert.equal((await reserve(ann, 6)).ok, true); assert.equal((await reserve(ann, 4)).ok, true);
  assert.equal((await reserve(ann, 1)).status, 429);
});
test('the window rolls', async () => {
  const { c, reserve } = setup();
  await reserve(ann, 6); c.t += 120000; await reserve(ann, 4);
  const no = await reserve(ann, 5); assert.deepEqual([no.status, no.retryAfter], [429, 180]);
  c.t += 179999; assert.equal((await reserve(ann, 5)).ok, false);
  c.t += 1; assert.equal((await reserve(ann, 6)).ok, true); assert.equal((await reserve(ann, 1)).ok, false);
});
test('a refused upload does not use up the limit', async () => {
  const { reserve } = setup(); await reserve(ann, 8); await reserve(ann, 5); assert.equal((await reserve(ann, 2)).ok, true);
});
test('name and date spellings are the same patient; other patients are separate', async () => {
  const k = (firstName, lastName, dob) => patientKey({ firstName, lastName, dob }, 's');
  assert.equal(k(' José ', "O'Neil-Smith", '1950-02-03'), k('jose', 'ONEIL SMITH', '2/3/1950'));
  assert.notEqual(k('Ann', 'Example', '1950-02-03'), k('Ann', 'Example', '1950-02-04'));
});
test('bad input is refused and nothing readable is stored', async () => {
  const { reserve, store } = setup();
  for (const [p, n] of [[{ ...ann, dob: '1950-02-31' }, 1], [{ ...ann, firstName: '--' }, 1], [ann, 0], [ann, 11]]) assert.equal((await reserve(p, n)).status, 400);
  await reserve(ann, 1); assert.doesNotMatch(JSON.stringify([...store.data]), /ann|example|1950/i);
});
test('simultaneous submissions cannot pass together', async () => {
  const { reserve } = setup(); const r = await Promise.all([reserve(ann, 6), reserve(ann, 6), reserve(ann, 4)]);
  assert.deepEqual(r.map(x => x.ok), [true, false, true]);
});
test('expired entries leave the window exactly at 5 minutes', async () => {
  const { c, reserve } = setup(); await reserve(ann, 10); c.t += WINDOW_MS; assert.equal((await reserve(ann, 10)).ok, true);
});
