// Build-time color sampling: five swatches per piece, straight from the image pixels.
import sharp from 'sharp';
import { contrast, kmeans, luminance, roles, safeMix, toHex, type RGB } from './content-core.ts';
import type { Work } from './content';

export interface Swatch {
  hex: string;
  rgb: RGB;
  share: number;
  /** text color that reads on this swatch */
  label: string;
}

export interface Palette {
  swatches: Swatch[];
  ground: string;
  ink: string;
  /** quieter ink that still passes AA on the ground */
  soft: string;
  accent: string;
  /** four colors for a background wash, all dark enough that ink stays readable over them */
  wash: [string, string, string, string];
}

const cache = new Map<string, Promise<Palette>>();
const LIGHT: RGB = [246, 244, 240];
const DARK: RGB = [18, 17, 20];

// keep the ground dark enough that light ink always reads, whatever the piece looks like
const deepen = (c: RGB, max = 0.24): RGB => {
  const l = (c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722) / 255;
  return l <= max ? c : (c.map((v) => v * (max / l)) as RGB);
};

export function paletteOf(piece: Work): Promise<Palette> {
  if (!cache.has(piece.fsPath)) {
    cache.set(
      piece.fsPath,
      (async () => {
        const { data } = await sharp(piece.fsPath).resize(64, 64, { fit: 'inside' }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
        const found = kmeans(data, 5);
        const ground = deepen(roles(found).ground);
        const { ink, accent } = roles([{ rgb: ground, share: 1 }, ...found]);
        const byLight = [...found].sort((a, b) => luminance(a.rgb) - luminance(b.rgb)).map((s) => s.rgb);
        const washOf = (c: RGB, t: number) => toHex(safeMix(ground, c, ink, t));
        return {
          swatches: found.map((s) => ({ hex: toHex(s.rgb), rgb: s.rgb, share: s.share, label: toHex(contrast(s.rgb, DARK) >= contrast(s.rgb, LIGHT) ? DARK : LIGHT) })),
          ground: toHex(ground),
          ink: toHex(ink),
          soft: toHex(safeMix(ink, ground, ground, 0.3)),
          accent: toHex(accent),
          wash: [toHex(ground), washOf(byLight[1] ?? accent, 0.5), washOf(accent, 0.55), washOf(byLight.at(-1) ?? ink, 0.4)],
        };
      })(),
    );
  }
  return cache.get(piece.fsPath)!;
}
