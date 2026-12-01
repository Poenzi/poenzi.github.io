import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estimate, orderText, type Choice, type Priced } from './order.ts';

const P: Priced = {
  tiers: [
    { name: 'Headshot', sketch: 350, rendered: 675 },
    { name: 'Bust-up', sketch: 450, rendered: 900 },
  ],
  extra: { sketch: 125, rendered: 225 },
  backgrounds: [
    { name: 'Simple', price: 300 },
    { name: 'Detailed', price: null },
  ],
};
const C: Choice = { tier: 1, finish: 'rendered', background: -1, extras: 1, character: ' Mira ', about: '', deadline: '' };

test('estimate adds the size, finish and extra characters', () => {
  assert.equal(estimate(P, C).total, 1125);
  assert.equal(estimate(P, { ...C, finish: 'sketch', extras: 2 }).total, 700);
});

test('backgrounds count only on rendered pieces, and text prices are quoted', () => {
  assert.equal(estimate(P, { ...C, background: 0 }).total, 1425);
  assert.deepEqual(estimate(P, { ...C, finish: 'sketch', background: 0 }), { total: 575, quoted: undefined });
  assert.deepEqual(estimate(P, { ...C, background: 1 }), { total: 1125, quoted: 'Detailed' });
});

test('the message carries every item her sheet asks for', () => {
  const text = orderText(P, { ...C, background: 1 }, 'Poen Riz', (n) => `₱${n.toLocaleString('en-US')}`);
  assert.match(text, /^Hi Poen Riz!/);
  assert.match(text, /Character: Mira\n/);
  assert.match(text, /Size: Bust-up, Rendered/);
  assert.match(text, /Background: Detailed \(quoted in chat\)/);
  assert.match(text, /Extra characters: 1/);
  assert.match(text, /Deadline: None/);
  assert.match(text, /₱1,125 plus the background/);
  assert.match(text, /Terms of Service\.$/);
  assert.match(orderText(P, { ...C, finish: 'sketch', background: 1 }, 'X', String), /Background: None/);
});
