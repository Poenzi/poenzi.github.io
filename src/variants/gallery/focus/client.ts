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
      const reel = root.querySelector<HTMLElement>('.reel')!;
      const now = root.querySelector<HTMLElement>('.now')!;
      const go = (i: number) => window.scrollTo({ top: st.start + ((st.end - st.start) * i) / (n - 1) });
      const ac = new AbortController();
      items.forEach((li, i) => {
        // a side piece is a step along the reel; only the centered piece opens the viewer
        li.addEventListener('click', (e) => {
          if (i === shown) return;
          e.preventDefault();
          e.stopPropagation();
          go(i);
        }, { capture: true, signal: ac.signal });
      });
      let shown = -1;
      const layout = (pos: number) => {
        const step = reel.clientWidth * 0.42;
        items.forEach((li, k) => {
          const d = k - pos;
          const a = Math.abs(d);
          const t = Math.min(a, 1);
          gsap.set(li, {
            xPercent: -50,
            yPercent: -50,
            x: d * step,
            scale: 1 - 0.4 * t,
            opacity: a <= 1 ? 1 - 0.65 * a : Math.max(0, 0.35 - (a - 1) * 0.35),
            pointerEvents: a < 1.5 ? 'auto' : 'none',
            zIndex: 10 - Math.round(a),
          });
        });
        const i = Math.round(pos);
        if (i !== shown) {
          shown = i;
          now.replaceChildren(...[...items[i].querySelector('.label')!.children].map((c) => c.cloneNode(true)));
        }
      };
      root.classList.add('is-reel');
      const sync = (self: ScrollTrigger) => layout(self.progress * (n - 1));
      const st = ScrollTrigger.create({ trigger: root, start: 'top top', end: () => '+=' + n * 28 + '%', pin: true, snap: { snapTo: 1 / (n - 1), duration: { min: 0.15, max: 0.35 }, delay: 0.05, ease: 'power2.out' }, invalidateOnRefresh: true, onUpdate: sync, onRefresh: sync });
      layout(st.progress * (n - 1));
      return () => {
        ac.abort();
        root.classList.remove('is-reel');
        gsap.set(items, { clearProps: 'all' });
        now.replaceChildren();
      };
    });
  };
  // a filter changes the piece count, so the reel is rebuilt on the pieces left showing
  const stopFilters = bindFilters(root, api.reduced ? undefined : (apply) => { mm?.revert(); apply(); build(); });
  if (!api.reduced) build();
  return () => {
    stopFilters();
    mm?.revert();
  };
};
