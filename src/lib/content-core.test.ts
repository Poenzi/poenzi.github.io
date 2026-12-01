import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPieces, contrast, fillWithStandins, kmeans, parseDetails, parseName, parseSite, roles, safeMix } from './content-core.ts';

test('file names become titles and order', () => {
  assert.deepEqual(parseName('03-moonlit-koi.png'), { order: 3, title: 'Moonlit koi' });
  assert.deepEqual(parseName('12_Late night_study.JPG'), { order: 12, title: 'Late night study' });
  assert.deepEqual(parseName('sketch.png'), { order: Number.POSITIVE_INFINITY, title: 'Sketch' });
  assert.equal(parseName('07.png').title, 'Untitled');
});

test('details override titles, featured pieces lead, then numbered order', () => {
  const files = [
    { file: '02-b.png', category: 'colored' as const, image: 2 },
    { file: '01-a.png', category: 'colored' as const, image: 1 },
    { file: '09-c.png', category: 'sketch' as const, image: 3 },
  ];
  const pieces = buildPieces(files, { sketch: { '09-c.png': { title: 'Harbor', featured: true } } }, false, 'works');
  assert.deepEqual(pieces.map((p) => p.title), ['Harbor', 'A', 'B']);
});

test('a details entry for a missing image is a clear error', () => {
  assert.throws(
    () => buildPieces([{ file: 'a.png', category: 'colored', image: 0 }], { colored: { 'typo.png': {} } }, false, 'src/assets/works'),
    /details\.yaml mentions "typo\.png"/,
  );
});

test('stand-ins only fill up to the minimum', () => {
  assert.deepEqual(fillWithStandins([1, 2], [7, 8, 9], 4), [1, 2, 7, 8]);
  assert.deepEqual(fillWithStandins([1, 2, 3, 4, 5], [7, 8], 4), [1, 2, 3, 4, 5]);
});

const SITE = `
artist: { name: Test, tagline: Hi, bio: Hello }
commissions:
  status: open
  tiers: [{ name: Bust, sketch: 450, rendered: 900 }]
contact: { email: a@b.example }
`;

test('site.yaml parses with defaults', () => {
  const site = parseSite(SITE);
  assert.equal(site.commissions.currency, 'PHP');
  assert.equal(site.sample_content, false);
  assert.deepEqual(site.contact.socials, []);
  assert.equal(site.design.hero, 'stack');
  assert.equal(site.design.lab, true);
});

test('site.yaml typos fail with the field name', () => {
  assert.throws(() => parseSite(SITE.replace('status: open', 'status: opne')), /commissions\.status/);
  assert.throws(() => parseSite(SITE.replace('status: open', 'status: open\n  meduim: x')), /meduim/);
  assert.throws(() => parseSite('artist: [unclosed'), /site\.yaml/);
});

test('details.yaml rejects unknown keys', () => {
  assert.throws(() => parseDetails('a.png: { meduim: Ink }', 'x/details.yaml'), /meduim/);
  assert.deepEqual(parseDetails('', 'x/details.yaml'), {});
});

test('kmeans finds the two colors of a two-color image', () => {
  const px = [...Array(60)].flatMap((_, i) => (i < 40 ? [200, 30, 30] : [10, 10, 60]));
  const out = kmeans(px, 2);
  assert.deepEqual(out[0].rgb, [200, 30, 30]);
  assert.ok(Math.abs(out[0].share - 2 / 3) < 1e-9);
  assert.deepEqual(out[1].rgb, [10, 10, 60]);
});


test('safeMix never drops below the contrast floor', () => {
  const ink: [number, number, number] = [245, 243, 238];
  const c = safeMix([20, 20, 24], [250, 210, 180], ink);
  assert.ok(contrast(c, ink) >= 4.5);
  assert.notDeepEqual(c, [20, 20, 24]);
});

test('roles always give readable ink on the ground', () => {
  const r = roles([{ rgb: [240, 238, 232], share: 0.5 }, { rgb: [40, 38, 44], share: 0.3 }, { rgb: [180, 80, 74], share: 0.2 }]);
  assert.deepEqual(r.ground, [40, 38, 44]);
  assert.ok(contrast(r.ink, r.ground) >= 4.5);
  // muddy palette with no readable swatch falls back to a neutral ink
  const muddy = roles([{ rgb: [90, 90, 90], share: 0.6 }, { rgb: [110, 105, 100], share: 0.4 }]);
  assert.ok(contrast(muddy.ink, muddy.ground) >= 4.5);
});
