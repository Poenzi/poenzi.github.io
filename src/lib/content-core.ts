// Plain functions behind the content pipeline. No Astro imports, so `node --test` can run them.
import { parse } from 'yaml';
import { z } from 'astro/zod';
import { chroma, contrast, luminance, type RGB } from './color.ts';

export * from './color.ts';

export type Category = 'colored' | 'sketch';
export const CATEGORIES: Category[] = ['colored', 'sketch'];

const detailSchema = z.strictObject({
  title: z.string().min(1).optional(),
  medium: z.string().min(1).optional(),
  size: z.string().min(1).optional(),
  year: z.union([z.string(), z.number()]).transform(String).optional(),
  alt: z.string().min(1).optional(),
  featured: z.boolean().optional(),
  // stand-ins only: who made it and where it came from
  artist: z.string().min(1).optional(),
  source: z.url().optional(),
});
export type Details = z.infer<typeof detailSchema>;
const detailsFileSchema = z.record(z.string(), detailSchema);

const price = z.number().nonnegative();

// one size, priced as a sketch and as a fully rendered piece
const tierSchema = z.strictObject({
  name: z.string().min(1),
  sketch: price,
  rendered: price,
  includes: z.array(z.string()).default([]),
  example: z.string().min(1).optional(),
  /** how far down the size guide piece this size reaches, in percent */
  reach: z.number().min(1).max(100).optional(),
});

const hex = z.string().regex(/^#[0-9a-f]{6}$/i, 'use a color like #1a2b3c');

// The look of the site. The control panel on the page writes these for you (Copy settings).
const designSchema = z
  .strictObject({
    /** true: every choice is open in the Design panel. false: panel off. A list such as [intro, transition]: only those stay open. */
    lab: z.union([z.boolean(), z.array(z.string())]).default(true),
    nav: z.string().default('dock'),
    hero: z.string().default('stack'),
    gallery: z.string().default('spotlight'),
    commissions: z.string().default('ticket'),
    backdrop: z.string().default('gradient'),
    reveal: z.string().default('zoom'),
    cursor: z.string().default('none'),
    intro: z.string().default('none'),
    transition: z.string().default('none'),
    palette: z.string().default('art'),
    type: z.string().default('italiana'),
    shape: z.string().default('soft'),
    smooth: z.boolean().default(true),
    follow: z.boolean().default(true),
    bg: hex.default('#14131a'),
    /** optional secondary color for panels and section bands (custom palette only) */
    surface: hex.optional(),
    ink: hex.default('#f3f1ec'),
    accent: hex.default('#ff6a3d'),
  })
  .prefault({});

export const siteSchema = z.strictObject({
  design: designSchema,
  sample_content: z.boolean().default(false),
  artist: z.strictObject({
    name: z.string().min(1),
    handle: z.string().min(1).optional(),
    tagline: z.string().min(1),
    bio: z.string().min(1),
    /** folder/file of the piece shown beside About */
    portrait: z.string().min(1).optional(),
    facts: z.array(z.strictObject({ label: z.string().min(1), value: z.string().min(1) })).default([]),
  }),
  commissions: z.strictObject({
    status: z.enum(['open', 'closed', 'waitlist']),
    slots: z.number().int().nonnegative().optional(),
    currency: z.string().min(1).default('PHP'),
    tiers: z.array(tierSchema).min(1),
    extra_character: z.strictObject({ sketch: price, rendered: price }).optional(),
    /** rendered pieces only. A price that is text, like "ask", is quoted in chat. */
    backgrounds: z.array(z.strictObject({ name: z.string().min(1), price: z.union([price, z.string().min(1)]) })).default([]),
    process: z.array(z.string()).default([]),
    turnaround: z.string().optional(),
    payment: z.array(z.string()).default([]),
    will_draw: z.array(z.string()).default([]),
    wont_draw: z.array(z.string()).default([]),
    delivery: z.string().optional(),
    terms: z.array(z.string()).default([]),
  }),
  contact: z.strictObject({
    email: z.email().optional(),
    /** an m.me chat link; the commission form copies a message to paste there */
    messenger: z.url().optional(),
    form: z.union([z.url(), z.literal('')]).optional(),
    socials: z.array(z.strictObject({ label: z.string().min(1), url: z.url() })).default([]),
  }),
});
export type Site = z.infer<typeof siteSchema>;

/** Parse YAML text and validate it, failing with a message that names the file, the field and the problem. */
export function readYaml<S extends z.ZodType>(text: string, where: string, schema: S): z.infer<S> {
  let data: unknown;
  try {
    data = parse(text, { prettyErrors: true });
  } catch (e) {
    throw new Error(`${where}: ${(e as Error).message}`);
  }
  const result = schema.safeParse(data ?? {});
  if (!result.success) {
    const lines = result.error.issues.map((i) => `  ${i.path.join('.') || '(top)'}: ${i.message}`);
    throw new Error(`${where} has a problem:\n${lines.join('\n')}`);
  }
  return result.data;
}

export const parseSite = (text: string) => readYaml(text, 'src/content/site.yaml', siteSchema);
export const parseDetails = (text: string, where: string) => readYaml(text, where, detailsFileSchema);

/** "03-moonlit-koi.png" -> { order: 3, title: "Moonlit koi" }. Unnumbered files sort after numbered ones. */
export function parseName(file: string): { order: number; title: string } {
  const base = file.replace(/\.[^.]+$/, '');
  const m = base.match(/^(\d+)[-_ ]*/);
  const words = base.slice(m ? m[0].length : 0).replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  return { order: m ? Number(m[1]) : Number.POSITIVE_INFINITY, title: words ? words[0].toUpperCase() + words.slice(1) : 'Untitled' };
}

export interface Piece<Img> {
  id: string;
  file: string;
  category: Category;
  order: number;
  title: string;
  image: Img;
  details: Details;
  standin: boolean;
}

/** Turn image files plus optional details.yaml maps into sorted pieces. A details entry for a missing file is an error. */
export function buildPieces<Img>(
  files: { file: string; category: Category; image: Img }[],
  details: Partial<Record<Category, Record<string, Details>>>,
  standin: boolean,
  root: string,
): Piece<Img>[] {
  for (const cat of CATEGORIES) {
    for (const name of Object.keys(details[cat] ?? {})) {
      if (!files.some((f) => f.category === cat && f.file === name)) {
        throw new Error(`${root}/${cat}/details.yaml mentions "${name}", but there is no image with that name in ${root}/${cat}/.`);
      }
    }
  }
  return files
    .map(({ file, category, image }) => {
      const d = details[category]?.[file] ?? {};
      const { order, title } = parseName(file);
      return { id: `${standin ? 's' : 'w'}-${category}-${file}`, file, category, order, title: d.title ?? title, image, details: d, standin };
    })
    // featured first, then colored before sketches, then by number
    .sort((a, b) => Number(b.details.featured ?? false) - Number(a.details.featured ?? false) || CATEGORIES.indexOf(a.category) - CATEGORIES.indexOf(b.category) || a.order - b.order || a.title.localeCompare(b.title));
}

/** Her work first; stand-ins only top the list up to `min` while she has fewer pieces than that. */
export function fillWithStandins<T>(works: T[], standins: T[], min: number): T[] {
  return [...works, ...standins.slice(0, Math.max(0, min - works.length))];
}

// ---- color: palettes sampled from the art ----

/** Deterministic k-means over packed RGB bytes. Returns up to k colors with their share of the image, biggest first. */
export function kmeans(px: Uint8Array | number[], k = 5, rounds = 12): { rgb: RGB; share: number }[] {
  const n = Math.floor(px.length / 3);
  if (n === 0) return [];
  const at = (i: number): RGB => [px[i * 3], px[i * 3 + 1], px[i * 3 + 2]];
  // seed with pixels spread evenly across the brightness range, so runs are repeatable
  const byLight = [...Array(n).keys()].sort((a, b) => luminance(at(a)) - luminance(at(b)));
  let centers: RGB[] = Array.from({ length: Math.min(k, n) }, (_, i) => at(byLight[Math.floor(((i + 0.5) / Math.min(k, n)) * n)]));
  let counts: number[] = [];
  for (let round = 0; round < rounds; round++) {
    const sums = centers.map(() => [0, 0, 0]);
    counts = centers.map(() => 0);
    for (let i = 0; i < n; i++) {
      const p = at(i);
      let best = 0;
      let bestD = Infinity;
      centers.forEach((c, j) => {
        const d = (p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2;
        if (d < bestD) [best, bestD] = [j, d];
      });
      sums[best][0] += p[0];
      sums[best][1] += p[1];
      sums[best][2] += p[2];
      counts[best]++;
    }
    centers = centers.map((c, j) => (counts[j] ? [sums[j][0] / counts[j], sums[j][1] / counts[j], sums[j][2] / counts[j]] : c));
  }
  return centers
    .map((rgb, j) => ({ rgb: rgb.map(Math.round) as RGB, share: counts[j] / n }))
    .filter((c) => c.share > 0)
    .sort((a, b) => b.share - a.share);
}

/**
 * Pick roles from a palette: ground (darkest swatch with real presence), ink (readable on ground, AA or better),
 * accent (most colorful swatch that still reads on ground). Falls back to near-white or near-black ink when no swatch passes.
 */
export function roles(swatches: { rgb: RGB; share: number }[]) {
  const present = swatches.filter((s) => s.share >= 0.03);
  const pool = present.length ? present : swatches;
  const ground = [...pool].sort((a, b) => luminance(a.rgb) - luminance(b.rgb))[0].rgb;
  const readable = pool.filter((s) => contrast(s.rgb, ground) >= 4.5).sort((a, b) => contrast(b.rgb, ground) - contrast(a.rgb, ground));
  const ink: RGB = readable[0]?.rgb ?? (luminance(ground) > 0.18 ? [20, 18, 22] : [246, 244, 240]);
  const accent = [...pool].filter((s) => contrast(s.rgb, ground) >= 3).sort((a, b) => chroma(b.rgb) - chroma(a.rgb))[0]?.rgb ?? ink;
  return { ground, ink, accent };
}
