import { test } from 'node:test';
import assert from 'node:assert/strict';
import { colorsFrom, PALETTES } from './design.ts';
import { contrast, fromHex } from '../lib/color.ts';

const readable = (c: ReturnType<typeof colorsFrom>) => {
  const ink = fromHex(c.ink);
  assert.ok(contrast(ink, fromHex(c.bg)) >= 4.5, 'ink on bg');
  assert.ok(contrast(fromHex(c.soft), fromHex(c.bg)) >= 4.5, 'soft on bg');
  assert.ok(contrast(ink, fromHex(c.surface)) >= 4.5, 'ink on surface');
  assert.ok(contrast(fromHex(c.accent), fromHex(c.bg)) >= 3, 'accent on bg');
  assert.ok(contrast(fromHex(c.onAccent), fromHex(c.accent)) >= 4.5, 'text on accent');
  for (const w of c.wash) assert.ok(contrast(ink, fromHex(w)) >= 4.5, 'ink on wash');
};

test('every preset palette is readable', () => {
  for (const p of Object.values(PALETTES)) readable(colorsFrom(p.bg, p.ink, p.accent));
});

test('bad custom picks get repaired, not shipped', () => {
  readable(colorsFrom('#777777', '#808080', '#7a7a7a'));
  readable(colorsFrom('#ffffff', '#ffffff', '#ffff00'));
  readable(colorsFrom('#000000', '#000000', '#000011'));
});

test('a chosen secondary color is used and stays readable', () => {
  const c = colorsFrom('#081e3a', '#ecd39c', '#91d9a3', '#143a66');
  assert.equal(c.surface, '#143a66');
  readable(c);
  // too light a secondary gets pulled back toward the background until text reads
  readable(colorsFrom('#081e3a', '#ecd39c', '#91d9a3', '#f0e6c8'));
});
