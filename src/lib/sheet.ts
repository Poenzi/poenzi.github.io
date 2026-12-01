// The commission sheet, prepared once so every commission layout shows the same facts.
import { creditFor, exampleFor, formatPrice, site } from './content';
import type { Priced } from './order.ts';

const c = site.commissions;
const plus = (n: number) => `+${formatPrice(n)}`;

export const sheet = {
  status: c.status,
  statusText: { open: 'Open for commissions', waitlist: 'Waitlist open', closed: 'Commissions closed' }[c.status],
  /** one word, for stickers and badges */
  statusShort: { open: 'Open', waitlist: 'Waitlist', closed: 'Closed' }[c.status],
  slotsText: c.status === 'open' && c.slots !== undefined ? `${c.slots} ${c.slots === 1 ? 'slot' : 'slots'} left` : undefined,
  /** true while prices and terms are samples: every layout must say so */
  sample: site.sample_content,
  currency: c.currency,
  tiers: c.tiers.map((t, i) => {
    const ex = exampleFor(t.example);
    return { ...t, reach: t.reach ?? Math.round(((i + 1) / c.tiers.length) * 100), sketchText: formatPrice(t.sketch), renderedText: formatPrice(t.rendered), ex, exNote: ex?.standin ? `Example is a stand-in: ${creditFor(ex)}` : undefined };
  }),
  extraCharacter: c.extra_character && { sketch: plus(c.extra_character.sketch), rendered: plus(c.extra_character.rendered) },
  /** rendered pieces only */
  backgrounds: c.backgrounds.map((b) => ({ name: b.name, text: typeof b.price === 'number' ? plus(b.price) : 'Quoted in chat' })),
  /** numbers for the live estimate and the request message */
  priced: {
    tiers: c.tiers.map(({ name, sketch, rendered }) => ({ name, sketch, rendered })),
    extra: c.extra_character ?? null,
    backgrounds: c.backgrounds.map((b) => ({ name: b.name, price: typeof b.price === 'number' ? b.price : null })),
  } satisfies Priced,
  process: c.process,
  turnaround: c.turnaround,
  payment: c.payment,
  delivery: c.delivery,
  willDraw: c.will_draw,
  wontDraw: c.wont_draw,
  terms: c.terms,
};
