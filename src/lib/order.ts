// The commission request: a live starting estimate and the message a client pastes into Messenger.
// Plain functions, so `node --test` can run them.

export type Finish = 'sketch' | 'rendered';

export interface Priced {
  tiers: { name: string; sketch: number; rendered: number }[];
  extra: { sketch: number; rendered: number } | null;
  /** price null means it is quoted in chat */
  backgrounds: { name: string; price: number | null }[];
}

export interface Choice {
  tier: number;
  finish: Finish;
  /** index into backgrounds, -1 for none */
  background: number;
  extras: number;
  character: string;
  about: string;
  deadline: string;
}

/** Backgrounds only come with rendered pieces. */
const backgroundOf = (p: Priced, c: Choice) => (c.finish === 'rendered' ? p.backgrounds[c.background] : undefined);

export function estimate(p: Priced, c: Choice): { total: number; quoted?: string } {
  const bg = backgroundOf(p, c);
  const total = p.tiers[c.tier][c.finish] + c.extras * (p.extra?.[c.finish] ?? 0) + (bg?.price ?? 0);
  return { total, quoted: bg && bg.price === null ? bg.name : undefined };
}

export function orderText(p: Priced, c: Choice, artist: string, money: (n: number) => string): string {
  const bg = backgroundOf(p, c);
  const { total, quoted } = estimate(p, c);
  return [
    `Hi ${artist}! I'd like to commission you.`,
    '',
    `Character: ${c.character.trim() || 'not named yet'}`,
    `Size: ${p.tiers[c.tier].name}, ${c.finish === 'sketch' ? 'Sketch' : 'Rendered'}`,
    `Background: ${bg ? `${bg.name}${quoted ? ' (quoted in chat)' : ''}` : 'None'}`,
    ...(p.extra ? [`Extra characters: ${c.extras}`] : []),
    `Deadline: ${c.deadline.trim() || 'None'}`,
    `Starting estimate from your site: ${money(total)}${quoted ? ' plus the background' : ''}`,
    '',
    `About the piece: ${c.about.trim() || "I'll explain in my next message."}`,
    "I'll send my references in the next message.",
    '',
    "I've read your Terms of Service.",
  ].join('\n');
}
