// Color math with no imports, so both the build and the browser can use it.

export type RGB = [number, number, number];

const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
export const luminance = ([r, g, b]: RGB) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
export const contrast = (a: RGB, b: RGB) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
export const chroma = ([r, g, b]: RGB) => Math.max(r, g, b) - Math.min(r, g, b);
export const toHex = (c: RGB) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
export const fromHex = (hex: string): RGB => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;

export const mix = (a: RGB, b: RGB, t: number): RGB => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as RGB;

/** Move from `base` toward `target` as far as possible (up to `t`) while `ink` keeps at least `min` contrast. */
export function safeMix(base: RGB, target: RGB, ink: RGB, t = 0.6, min = 4.5): RGB {
  for (let s = t; s > 0; s -= 0.05) {
    const c = mix(base, target, s);
    if (contrast(c, ink) >= min) return c;
  }
  return base;
}
