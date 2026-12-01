// Loads the art and the settings once per build. Her work lives in src/assets/works/<colored|sketch>/,
// stand-ins in src/assets/standins/ only top the gallery up while she has few pieces.
import type { ImageMetadata } from 'astro';
import path from 'node:path';
import siteText from '../content/site.yaml?raw';
import { buildPieces, CATEGORIES, fillWithStandins, parseDetails, parseSite, type Category, type Details, type Piece } from './content-core.ts';

export type { Category, Piece };
export type Work = Piece<ImageMetadata> & { fsPath: string };

const IMAGE_EXT = /\.(jpe?g|png|webp|avif|gif)$/i;
const MIN_PIECES = 12;

// Vite needs literal patterns here; the uppercase variants cover phone uploads like IMG_0042.JPG.
const workFiles = import.meta.glob<{ default: ImageMetadata }>('../assets/works/*/*.{jpg,jpeg,png,webp,avif,gif,JPG,JPEG,PNG,WEBP,AVIF,GIF}', { eager: true });
const standinFiles = import.meta.glob<{ default: ImageMetadata }>('../assets/standins/*/*.{jpg,jpeg,png,webp,avif}', { eager: true });
const workDetails = import.meta.glob<string>('../assets/works/*/details.yaml', { eager: true, query: '?raw', import: 'default' });
const standinDetails = import.meta.glob<string>('../assets/standins/*/details.yaml', { eager: true, query: '?raw', import: 'default' });
const unsupported = Object.keys(import.meta.glob('../assets/works/**/*.{heic,HEIC,heif,HEIF,tif,tiff,TIF,TIFF,psd,PSD}'));

if (unsupported.length) {
  throw new Error(`These files can't be shown on a website: ${unsupported.map((f) => f.replace('../', 'src/')).join(', ')}. Export them as JPG or PNG and upload those instead.`);
}

const parts = (key: string) => key.split('/').slice(-2) as [string, string]; // [folder, file]

function load(files: Record<string, { default: ImageMetadata }>, detailTexts: Record<string, string>, standin: boolean, root: string) {
  const details: Partial<Record<Category, Record<string, Details>>> = {};
  for (const [key, text] of Object.entries(detailTexts)) {
    details[parts(key)[0] as Category] = parseDetails(text, `${root}/${parts(key)[0]}/details.yaml`);
  }
  const list = Object.entries(files).map(([key, mod]) => {
    const [folder, file] = parts(key);
    if (!CATEGORIES.includes(folder as Category)) {
      throw new Error(`${root}/${folder}/ is not a known folder. Put images in ${root}/colored/ or ${root}/sketch/.`);
    }
    return { file, category: folder as Category, image: mod.default, key };
  });
  const pieces = buildPieces(list.filter((f) => IMAGE_EXT.test(f.file)), details, standin, root);
  return pieces.map((p) => ({ ...p, fsPath: path.resolve('src/lib', list.find((f) => f.file === p.file && f.category === p.category)!.key) }));
}

const works = load(workFiles, workDetails, false, 'src/assets/works');
const standins = load(standinFiles, standinDetails, true, 'src/assets/standins');

/** Every piece to show, her work first. Each has `fsPath` for build-time tools such as color sampling. */
export const pieces = fillWithStandins(works, standins, MIN_PIECES);
export const usingStandins = pieces.some((p) => p.standin);
export const hasOwnWork = works.length > 0;
export const site = parseSite(siteText);

// tier examples name a real image as folder/file (names repeat across folders), so a typo fails the build instead of showing a blank
const at = (ex: string) => (p: Work) => `${p.category}/${p.file}` === ex;
for (const tier of site.commissions.tiers) {
  if (!tier.example) continue;
  const own = works.some(at(tier.example));
  if (!own && !standins.some(at(tier.example))) {
    throw new Error(`src/content/site.yaml: tier "${tier.name}" uses example "${tier.example}", but there is no such image. Write it as folder/file, like colored/02.png.`);
  }
  // once the sheet is marked as real, a museum piece must not pose as a commission example
  if (!own && !site.sample_content) {
    throw new Error(`src/content/site.yaml: tier "${tier.name}" still uses the stand-in "${tier.example}" as its example. Pick one of your own images.`);
  }
}

export const exampleFor = (ex?: string) => (ex ? (works.find(at(ex)) ?? standins.find(at(ex))) : undefined);

if (site.artist.portrait && !works.some(at(site.artist.portrait))) {
  throw new Error(`src/content/site.yaml: artist.portrait "${site.artist.portrait}" is not one of your images. Write it as folder/file, like colored/14.webp.`);
}
export const portrait = exampleFor(site.artist.portrait);

export const formatPrice = (n: number) => `${site.commissions.currency === 'PHP' ? '₱' : `${site.commissions.currency} `}${n.toLocaleString('en-US')}`;

/** Alt text: her own words when given, otherwise title plus medium. */
export const altFor = (p: Work) => p.details.alt ?? [p.title, p.details.medium].filter(Boolean).join(', ');

export const creditFor = (p: Work) => (p.standin ? [p.details.artist, p.details.year].filter(Boolean).join(', ') : undefined);

/** Caption line under a piece: medium, size and year. */
export const metaFor = (p: Work) => [p.details.medium, p.details.size, p.standin ? undefined : p.details.year].filter(Boolean).join(', ');

/** Says so when a piece is museum stand-in art. Show it wherever a stand-in appears. */
export const standinNote = (p: Work) => (p.standin ? `Stand-in: ${creditFor(p)}` : undefined);
