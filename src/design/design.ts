// The design model: every choice the control panel offers, and how three picked colors become a full palette.
// No Astro or browser imports, so the build, the browser and `node --test` all share it.
import { contrast, fromHex, luminance, mix, safeMix, toHex, type RGB } from '../lib/color.ts';

/** Pieces of the page that can be swapped. `view` slots render markup; the others only run a script. */
export const SLOTS = {
  nav: { label: 'Navigation', view: true },
  hero: { label: 'Hero', view: true },
  gallery: { label: 'Gallery', view: true },
  commissions: { label: 'Commission sheet', view: true },
  backdrop: { label: 'Background', view: false, optional: true },
  reveal: { label: 'Scroll reveal', view: false, optional: false },
  cursor: { label: 'Cursor', view: false, optional: true },
  intro: { label: 'Intro animation', view: false, optional: true },
  transition: { label: 'Section transition', view: false, optional: true },
} as const;
export type Slot = keyof typeof SLOTS;
export const SLOT_NAMES = Object.keys(SLOTS) as Slot[];

/** Three colors are enough: everything else is derived so text always stays readable. */
export const PALETTES: Record<string, { label: string; bg: string; ink: string; accent: string }> = {
  night: { label: 'Night', bg: '#14131a', ink: '#f3f1ec', accent: '#ff6a3d' },
  gallery: { label: 'Gallery white', bg: '#f4f5f7', ink: '#15161a', accent: '#2f5bd3' },
  cobalt: { label: 'Cobalt', bg: '#22357a', ink: '#f4f4f1', accent: '#ff5a1f' },
  forest: { label: 'Forest', bg: '#14261f', ink: '#ece9df', accent: '#e3b23c' },
  plum: { label: 'Plum', bg: '#2a1830', ink: '#f6eaf3', accent: '#ff8fb1' },
  blush: { label: 'Blush', bg: '#fbe6ec', ink: '#2a1620', accent: '#c2255c' },
  riso: { label: 'Riso', bg: '#f3ede0', ink: '#111111', accent: '#ee1f8a' },
  mono: { label: 'Mono', bg: '#fafafa', ink: '#111111', accent: '#111111' },
  highlighter: { label: 'Highlighter', bg: '#f4d93c', ink: '#111111', accent: '#1e7a3c' },
};

/** Font pairings. The CSS for each lives in base.css under [data-type]. */
export const TYPES: Record<string, string> = { italiana: 'Italiana' };

export const SHAPES: Record<string, string> = { soft: 'Soft' };

export interface Design {
  nav: string;
  intro: string;
  transition: string;
  hero: string;
  gallery: string;
  commissions: string;
  backdrop: string;
  reveal: string;
  cursor: string;
  /** a PALETTES key, "art" (sampled from the featured piece) or "custom" (uses bg, ink, accent below) */
  palette: string;
  type: string;
  shape: string;
  /** smooth scrolling */
  smooth: boolean;
  /** re-color the page to match the piece in view */
  follow: boolean;
  bg: string;
  ink: string;
  accent: string;
  surface?: string;
}

export interface Colors {
  bg: string;
  surface: string;
  ink: string;
  soft: string;
  accent: string;
  onAccent: string;
  line: string;
  /** four background-safe colors for washes and shaders: body text stays readable over all of them */
  wash: [string, string, string, string];
  dark: boolean;
}

const LIGHT: RGB = [246, 244, 240];
const DARK: RGB = [18, 17, 20];
// Off-white or off-black when one of them reads; pure white or black as the last resort (one of those always reaches 4.58).
const best = (on: RGB): RGB => {
  const soft = contrast(on, DARK) >= contrast(on, LIGHT) ? DARK : LIGHT;
  if (contrast(on, soft) >= 4.6) return soft;
  return contrast(on, [0, 0, 0]) >= contrast(on, [255, 255, 255]) ? [0, 0, 0] : [255, 255, 255];
};

/** Build a full palette from three colors. Ink and accent get nudged until they pass contrast, so no pick can break the page. */
/** `surfaceHex` is the optional secondary color (the 30 in 60-30-10); without it a faint tint of the background is used. */
export function colorsFrom(bgHex: string, inkHex: string, accentHex: string, surfaceHex?: string): Colors {
  const bg = fromHex(bgHex);
  const ink = contrast(fromHex(inkHex), bg) >= 4.5 ? fromHex(inkHex) : best(bg);
  let accent = fromHex(accentHex);
  for (let i = 0; i < 20 && contrast(accent, bg) < 3; i++) accent = mix(accent, ink, 0.1);
  return {
    bg: toHex(bg),
    // a chosen secondary keeps its hue but is pulled toward the background until text on it still reads
    surface: toHex(surfaceHex ? safeMix(bg, fromHex(surfaceHex), ink, 1, 4.6) : safeMix(bg, ink, ink, 0.07, 4.6)),
    ink: toHex(ink),
    soft: toHex(safeMix(ink, bg, bg, 0.32, 4.6)),
    accent: toHex(accent),
    onAccent: toHex(best(accent)),
    line: toHex(mix(bg, ink, 0.2)),
    wash: [toHex(bg), toHex(safeMix(bg, accent, ink, 0.35, 4.6)), toHex(safeMix(bg, ink, ink, 0.12, 4.6)), toHex(safeMix(bg, accent, ink, 0.18, 4.6))],
    dark: luminance(bg) < 0.4,
  };
}

/** The colors a design asks for. `art` is the palette sampled from the featured piece. */
export function colorsOf(d: Pick<Design, 'palette' | 'bg' | 'ink' | 'accent' | 'surface'>, art: { bg: string; ink: string; accent: string }): Colors {
  const p = d.palette === 'custom' ? d : d.palette === 'art' ? art : (PALETTES[d.palette] ?? PALETTES.night);
  return colorsFrom(p.bg, p.ink, p.accent, d.palette === 'custom' ? d.surface : undefined);
}

export const cssVars = (c: Colors) =>
  ({ '--bg': c.bg, '--surface': c.surface, '--ink': c.ink, '--soft': c.soft, '--accent': c.accent, '--on-accent': c.onAccent, '--line': c.line }) as Record<string, string>;
