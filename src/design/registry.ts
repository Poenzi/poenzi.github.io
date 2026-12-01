// Build-time list of every variant, found by folder: src/variants/<slot>/<id>/{meta.ts, View.astro, client.ts}.
// Adding a folder adds a choice; deleting a folder removes it. Nothing else needs editing.
import type { AstroComponentFactory } from 'astro/runtime/server/index.js';
import { PALETTES, SHAPES, SLOT_NAMES, SLOTS, TYPES, type Design, type Slot } from './design.ts';
import type { Meta } from './types.ts';

const metas = import.meta.glob<Meta>('../variants/*/*/meta.ts', { eager: true, import: 'default' });
const views = import.meta.glob<AstroComponentFactory>('../variants/*/*/View.astro', { eager: true, import: 'default' });

const where = (key: string) => key.split('/').slice(-3, -1) as [Slot, string];

export interface Option {
  id: string;
  label: string;
}

export const options = Object.fromEntries(
  SLOT_NAMES.map((slot) => [
    slot,
    [
      ...('optional' in SLOTS[slot] && SLOTS[slot].optional ? [{ id: 'none', label: 'None' }] : []),
      ...Object.entries(metas)
        .filter(([key]) => where(key)[0] === slot)
        .map(([key, meta]) => ({ id: where(key)[1], label: meta.label })),
    ],
  ]),
) as Record<Slot, Option[]>;

export const viewOf = (slot: Slot, id: string) => views[`../variants/${slot}/${id}/View.astro`];

/** Fail the build with a readable message when site.yaml names a choice that doesn't exist. */
export function checkDesign(d: Design) {
  const need = (field: string, value: string, choices: string[]) => {
    if (!choices.includes(value)) throw new Error(`src/content/site.yaml: design.${field} is "${value}", but the choices are: ${choices.join(', ')}.`);
  };
  for (const slot of SLOT_NAMES) {
    need(slot, d[slot], options[slot].map((o) => o.id));
    if (SLOTS[slot].view && !viewOf(slot, d[slot])) throw new Error(`src/variants/${slot}/${d[slot]}/ has no View.astro.`);
  }
  need('palette', d.palette, ['art', 'custom', ...Object.keys(PALETTES)]);
  need('type', d.type, Object.keys(TYPES));
  need('shape', d.shape, Object.keys(SHAPES));
}
