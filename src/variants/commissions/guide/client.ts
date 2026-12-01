import type { Mount } from '../../../design/types';
import { gsap } from '../../../lib/smooth';
import { estimate, orderText, type Choice, type Finish, type Priced } from '../../../lib/order';

// moves the ruler to the picked size, keeps a live starting price, and writes the request message (bindCopy wires the copy button)
export const mount: Mount = (root, api) => {
  const form = root.querySelector<HTMLFormElement>('.request');
  const sum = form?.querySelector<HTMLOutputElement>('.sum');
  const note = form?.querySelector<HTMLElement>('[data-note]');
  if (!form || !sum || !note) return;
  const cols = root.querySelector<HTMLElement>('.cols');
  const marks = [...root.querySelectorAll<HTMLElement>('.mark')];
  const priced: Priced = JSON.parse(form.dataset.prices ?? '{}');
  const prefix = form.dataset.prefix ?? '';
  const artist = form.dataset.artist ?? '';
  const baseNote = note.textContent ?? '';
  const copy = form.querySelector<HTMLButtonElement>('[data-copy]');
  const preview = form.querySelector<HTMLTextAreaElement>('#guide-message');
  const bg = form.querySelector<HTMLSelectElement>('select[name="background"]');
  const tos = form.querySelector<HTMLInputElement>('input[name="tos"]');
  const field = (name: string) => form.elements.namedItem(name) as HTMLInputElement | null;
  const checked = (name: string) => form.querySelector<HTMLInputElement>(`input[name="${name}"]:checked`)?.value;
  const money = (n: number) => `${prefix}${n.toLocaleString('en-US')}`;
  form.querySelectorAll<HTMLElement>('[data-js]').forEach((el) => (el.hidden = false));
  let last = '';

  function update() {
    const finish = (checked('finish') ?? 'rendered') as Finish;
    const tier = Number(checked('tier') ?? 0);
    if (bg) bg.disabled = finish === 'sketch';
    const mark = marks[tier];
    if (cols && mark) cols.style.setProperty('--reach', mark.style.getPropertyValue('--at'));
    marks.forEach((m) => m.classList.toggle('on', m === mark));
    const choice: Choice = {
      tier,
      finish,
      background: Number(bg?.value ?? -1),
      extras: Math.max(0, Math.min(5, Math.trunc(Number(field('extras')?.value) || 0))),
      character: field('character')?.value ?? '',
      about: field('about')?.value ?? '',
      deadline: field('deadline')?.value ?? '',
    };
    const { total, quoted } = estimate(priced, choice);
    const text = money(total);
    if (text !== last && last && !api.reduced) gsap.fromTo(sum!, { scale: 1.12 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' });
    sum!.value = last = text;
    note!.textContent = quoted ? `${baseNote} ${quoted} background quoted separately.` : baseNote;
    const message = orderText(priced, choice, artist, money);
    if (preview) preview.value = message;
    if (copy) {
      copy.dataset.copy = message;
      copy.disabled = !tos?.checked;
    }
  }

  const ac = new AbortController();
  form.addEventListener('input', update, { signal: ac.signal });
  form.addEventListener('change', update, { signal: ac.signal });
  form.addEventListener('submit', (e) => e.preventDefault(), { signal: ac.signal });
  form.querySelector('[data-open-terms]')?.addEventListener('click', () => root.querySelector<HTMLDetailsElement>('#guide-terms')?.setAttribute('open', ''), { signal: ac.signal });
  update();
  return () => {
    ac.abort();
    gsap.killTweensOf(sum);
  };
};
