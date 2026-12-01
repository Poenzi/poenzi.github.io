// Applies a design in the browser: shows the chosen variant of each slot, runs its script, sets colors,
// fonts and corners, and keeps the choice in the URL so a combination can be shared as a link.
import Lenis from 'lenis';
import { colorsFrom, colorsOf, cssVars, PALETTES, SHAPES, SLOT_NAMES, SLOTS, TYPES, type Colors, type Design, type Slot } from './design.ts';
import type { DesignApi, Mount } from './types.ts';
import { gsap, ScrollTrigger } from '../lib/smooth';
import { bindCopy } from '../lib/ui';

type Three = { bg: string; ink: string; accent: string };
interface Boot {
  design: Design;
  lab: boolean;
  /** the only keys that may change, when the lab is limited to a few open groups */
  open: string[] | null;
  options: Record<Slot, { id: string; label: string }[]>;
  art: Three;
  tints: Record<string, Three>;
}

const boot: Boot = JSON.parse(document.getElementById('design-boot')!.textContent!);
const clients = import.meta.glob<{ mount: Mount }>('../variants/*/*/client.{ts,tsx}');
const root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEYS = Object.keys(boot.design) as (keyof Design)[];
const HEX = /^#[0-9a-f]{6}$/i;

const choices: Record<string, string[]> = {
  ...Object.fromEntries(SLOT_NAMES.map((s) => [s, boot.options[s].map((o) => o.id)])),
  palette: ['art', 'custom', ...Object.keys(PALETTES)],
  type: Object.keys(TYPES),
  shape: Object.keys(SHAPES),
};

/** Keep only values the page can actually show, so a stale or hand-edited link can't break it. */
function clean(patch: Record<string, unknown>): Partial<Design> {
  const out: Record<string, unknown> = {};
  for (const key of KEYS) {
    if (boot.open && !boot.open.includes(key)) continue;
    const v = patch[key];
    if (v === undefined) continue;
    if (typeof boot.design[key] === 'boolean') out[key] = v === true || v === '1';
    else if (key in choices) choices[key].includes(String(v)) && (out[key] = v);
    else if (HEX.test(String(v))) out[key] = String(v).toLowerCase();
  }
  return out as Partial<Design>;
}

const fromUrl = () => {
  const q = new URLSearchParams(location.search);
  return clean(Object.fromEntries([...q].map(([k, v]) => [k, k === 'bg' || k === 'ink' || k === 'accent' || k === 'surface' ? `#${v}` : v])));
};

let state: Design = { ...boot.design, ...(boot.lab ? fromUrl() : {}) };

// ---- colors ----
let tint: Three | undefined; // set while "colors follow the art" has a piece in view
let colors: Colors;
const colorFns = new Set<(c: Colors) => void>();
const themeMeta = document.querySelector('meta[name="theme-color"]');

function paint() {
  colors = tint ? colorsFrom(tint.bg, tint.ink, tint.accent) : colorsOf(state, boot.art);
  for (const [k, v] of Object.entries(cssVars(colors))) root.style.setProperty(k, v);
  root.dataset.scheme = colors.dark ? 'dark' : 'light';
  themeMeta?.setAttribute('content', colors.bg);
  colorFns.forEach((fn) => fn(colors));
}

const api: DesignApi = {
  colors: () => colors,
  onColors(fn) {
    colorFns.add(fn);
    return () => colorFns.delete(fn);
  },
  reduced,
  jump(target) {
    const y = target.getBoundingClientRect().top + window.scrollY - navHeight();
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo({ top: y, behavior: 'instant' });
  },
};

// ---- slots ----
const live: Partial<Record<Slot, { id: string; off?: () => void }>> = {};
const hosts: Record<string, () => HTMLElement | null> = {
  backdrop: () => document.getElementById('fx-backdrop'),
  reveal: () => document.querySelector('main'),
  cursor: () => document.body,
  intro: () => document.body,
  transition: () => document.body,
};

/**
 * The loader: resolves once the fonts and every image in the first screen have loaded, filling the
 * intro cover's progress line (--p) on the way. The hero is a React island, so its images appear late.
 * shortcut: gives up after 8s and lets the intro play over whatever has loaded.
 */
function firstScreen(): Promise<void> {
  const cover = document.getElementById('intro-cover');
  const t0 = performance.now();
  let fonts = false;
  let p = 0;
  document.fonts.ready.then(() => (fonts = true));
  return new Promise((done) => {
    const step = () => {
      const imgs = [...document.images].filter((i) => i.loading !== 'lazy' && i.getBoundingClientRect().top < innerHeight);
      const ready = imgs.filter((i) => i.complete).length + Number(fonts);
      const heroIn = !!document.querySelector('[data-slot="hero"] img') || performance.now() - t0 > 1500;
      p = Math.max(p, ready / (imgs.length + 1));
      cover?.style.setProperty('--p', String(p));
      if ((ready === imgs.length + 1 && heroIn) || performance.now() - t0 > 8000) {
        cover?.style.setProperty('--p', '1');
        setTimeout(done, 300); // let the line finish filling
      } else requestAnimationFrame(step);
    };
    step();
  });
}

async function mountSlot(slot: Slot, force = false) {
  const id = state[slot];
  if (slot === 'intro' && (id === 'none' || reduced)) document.getElementById('intro-cover')?.remove();
  if (!force && live[slot]?.id === id) return;
  live[slot]?.off?.();
  const mine = (live[slot] = { id } as { id: string; off?: () => void });
  let target: HTMLElement | null;
  if (SLOTS[slot].view) {
    const variants = [...document.querySelectorAll<HTMLElement>(`[data-slot="${slot}"] > [data-variant]`)];
    variants.forEach((el) => (el.hidden = el.dataset.variant !== id));
    target = variants.find((el) => el.dataset.variant === id) ?? null;
  } else {
    target = hosts[slot]();
  }
  const load = clients[`../variants/${slot}/${id}/client.ts`] ?? clients[`../variants/${slot}/${id}/client.tsx`];
  if (!load || !target) return;
  if (slot === 'intro' && !force && document.getElementById('intro-cover')) await firstScreen();
  const mod = await load();
  if (live[slot] !== mine) return; // switched again while this one was loading
  mine.off = mod.mount(target, api) || undefined;
  ScrollTrigger.refresh();
}

// ---- smooth scrolling ----
let lenis: Lenis | undefined;
// --nav-h is a rem value that changes with the chosen nav, so measure it instead of parsing it
const navHeight = () => {
  const probe = document.body.appendChild(document.createElement('div'));
  probe.style.cssText = 'position:absolute;visibility:hidden;height:var(--nav-h)';
  const h = probe.offsetHeight;
  probe.remove();
  return h;
};
const tick = (t: number) => lenis?.raf(t * 1000);
function setSmooth(on: boolean) {
  if (on && !lenis && !reduced) {
    lenis = new Lenis({ anchors: { offset: -navHeight() } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
  } else if (!on && lenis) {
    gsap.ticker.remove(tick);
    lenis.destroy();
    lenis = undefined;
  }
}
document.addEventListener('lb:open', () => lenis?.stop());
document.addEventListener('lb:close', () => lenis?.start());
document.addEventListener('design:layout', () => {
  if (lenis) lenis.options.anchors = { offset: -navHeight() };
  ScrollTrigger.refresh();
});

// ---- colors follow the art: the piece crossing the middle of the screen sets the palette ----
let watcher: IntersectionObserver | undefined;
function setFollow(on: boolean) {
  watcher?.disconnect();
  watcher = undefined;
  if (!on) {
    if (tint) (tint = undefined), paint();
    return;
  }
  watcher = new IntersectionObserver(
    (entries) => {
      const hit = entries.filter((e) => e.isIntersecting).pop();
      if (!hit) return;
      const next = boot.tints[(hit.target as HTMLElement).dataset.piece ?? '']; // the hero has no piece id: back to the base palette
      if (next !== tint) (tint = next), paint();
    },
    { rootMargin: '-48% 0px -48% 0px' },
  );
  document.querySelectorAll(`[data-slot="hero"], [data-slot="gallery"] [data-variant="${state.gallery}"] [data-piece]`).forEach((el) => watcher!.observe(el));
}

// ---- apply and share ----
const changeFns = new Set<(d: Design) => void>();

function syncUrl() {
  const q = new URLSearchParams();
  for (const key of KEYS) {
    const v = state[key];
    if (v === boot.design[key]) continue;
    if ((key === 'bg' || key === 'ink' || key === 'accent' || key === 'surface') && state.palette !== 'custom') continue;
    q.set(key, typeof v === 'boolean' ? (v ? '1' : '0') : String(v).replace('#', ''));
  }
  history.replaceState(null, '', `${location.pathname}${q.size ? `?${q}` : ''}${location.hash}`);
}

async function apply(prev?: Design) {
  root.dataset.type = state.type;
  root.dataset.shape = state.shape;
  paint();
  setSmooth(state.smooth);
  const viewChanged = SLOT_NAMES.some((s) => SLOTS[s].view && prev && prev[s] !== state[s]);
  await Promise.all(SLOT_NAMES.map((s) => mountSlot(s, s === 'reveal' && viewChanged))); // reveals re-scan when the markup under them changes
  setFollow(state.follow);
  if (lenis) lenis.options.anchors = { offset: -navHeight() }; // the nav may have changed
  if (boot.lab) syncUrl();
  changeFns.forEach((fn) => fn(state));
}

const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];

export const design = {
  lab: boot.lab,
  options: boot.options,
  get: () => state,
  colors: () => colors,
  set(patch: Partial<Design>) {
    const prev = state;
    const next = clean(patch as Record<string, unknown>);
    // switching to custom starts from the colors already on screen
    if (next.palette === 'custom' && prev.palette !== 'custom' && !('bg' in next)) Object.assign(next, { bg: colors.bg, ink: colors.ink, accent: colors.accent });
    if (next.palette || next.bg || next.ink || next.accent) tint = undefined;
    state = { ...state, ...next };
    return apply(prev);
  },
  reset: () => design.set(boot.design),
  shuffle: () =>
    design.set({
      ...Object.fromEntries(SLOT_NAMES.map((s) => [s, pick(choices[s])])),
      palette: pick(choices.palette.filter((p) => p !== 'custom')),
      type: pick(choices.type),
      shape: pick(choices.shape),
    }),
  link: () => location.href,
  /** The block to paste into src/content/site.yaml to make this combination the real site. */
  yaml() {
    const lines = KEYS.filter((k) => state.palette === 'custom' || !['bg', 'ink', 'accent'].includes(k)).map((k) => `  ${k}: ${typeof state[k] === 'string' && String(state[k]).startsWith('#') ? `"${state[k]}"` : state[k]}`);
    return ['design:', '  lab: false', ...lines].join('\n');
  },
  onChange(fn: (d: Design) => void) {
    changeFns.add(fn);
    return () => changeFns.delete(fn);
  },
};

bindCopy();
apply().finally(() => root.classList.remove('booting'));
