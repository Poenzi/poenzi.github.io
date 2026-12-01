import type { Mount } from '../../../design/types';
import { gsap, ScrollTrigger } from '../../../lib/smooth';
import { bindFilters } from '../../../lib/ui';

const PINNED = '(min-width: 900px) and (prefers-reduced-motion: no-preference)';

export const mount: Mount = (root, api) => {
  const visible = () => [...root.querySelectorAll<HTMLElement>('.item')].filter((li) => !li.hidden);
  let mm: gsap.MatchMedia | undefined;
  const build = () => {
    mm = gsap.matchMedia();
    mm.add(PINNED, () => {
      const items = visible();
      const n = items.length;
      if (n < 2) return;
      const now = root.querySelector<HTMLElement>('.now')!;
      const index = root.querySelector<HTMLElement>('.index')!;
      const buttons = items.map((li, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.textContent = li.querySelector('h3')!.textContent;
        b.addEventListener('click', () => window.scrollTo({ top: st.start + ((st.end - st.start) * i) / (n - 1) }));
        return b;
      });
      index.replaceChildren(...buttons);
      let shown = -1;
      const show = (i: number) => {
        if (i === shown) return;
        shown = i;
        items.forEach((li, k) => li.classList.toggle('is-current', k === i));
        buttons.forEach((b, k) => b.classList.toggle('is-current', k === i));
        now.replaceChildren(...[...items[i].querySelector('.label')!.children].map((c) => c.cloneNode(true)));
      };
      root.classList.add('is-pinned');
      const sync = (self: ScrollTrigger) => show(Math.round(self.progress * (n - 1)));
      const st = ScrollTrigger.create({ trigger: root, start: 'top top', end: () => '+=' + n * 28 + '%', pin: true, scrub: 1, snap: { snapTo: 1 / (n - 1), duration: { min: 0.15, max: 0.35 }, delay: 0.05, ease: 'power2.out' }, invalidateOnRefresh: true, onUpdate: sync, onRefresh: sync });
      show(Math.round(st.progress * (n - 1)));
      return () => {
        root.classList.remove('is-pinned');
        items.forEach((li) => li.classList.remove('is-current'));
        index.replaceChildren();
        now.replaceChildren();
      };
    });
  };
  // a filter changes the piece count, so the whole scene is rebuilt on the pieces left showing
  const stopFilters = bindFilters(root, api.reduced ? undefined : (apply) => { mm?.revert(); apply(); build(); });
  if (!api.reduced) build();
  return () => {
    stopFilters();
    mm?.revert();
  };
};
