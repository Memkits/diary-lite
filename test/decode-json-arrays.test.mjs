import assert from 'node:assert/strict';
import test from 'node:test';

globalThis.location = new URL('http://localhost/');
const { decode_entries, decode_strings, decode_summaries } = await import('../js-out/app.diary.mjs');

test('decodes JSON arrays returned by the diary API', async () => {
  const json = (value) => Response.json(value).json();
  const entry = { id: 1, field: 'work', content: '今天的日记', created_at: 10, updated_at: 11 };
  const entries = decode_entries(await json([entry, { ...entry, id: 2 }]));
  assert.deepEqual(entries.map(({ id, content }) => [id, content]), [[1, entry.content], [2, entry.content]]);
  assert.deepEqual(decode_strings(await json(['work', 'home'])), ['work', 'home']);
  const [summary] = decode_summaries(await json([{ date: '2026-12-11', fields: ['work'] }]));
  assert.equal(summary.date, '2026-12-11');
  assert.deepEqual(summary.fields, ['work']);

  for (const decode of [decode_entries, decode_strings, decode_summaries]) {
    assert.deepEqual(decode([]), []);
  }
  assert.throws(() => decode_entries({}), /Expected-entries-array/);
  assert.throws(() => decode_strings([42]), /field/);
});
