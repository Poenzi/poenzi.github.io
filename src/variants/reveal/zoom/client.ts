import type { Mount } from '../../../design/types';
import { gsap, ScrollTrigger } from '../../../lib/smooth';

const shown = (el: HTMLElement) => el.offsetParent !== null && !el.closest('[data-slot="hero"]');
const gone = (el: HTMLElement) => el.getBoundingClientRect().bottom < 0; // already scrolled past: leave at its end state

function targets(root: HTMLElement) {
  const all = <T extends HTMLElement>(sel: string) => [...root.querySelectorAll<T>(sel)].filter(shown);
  const heads = all('[data-reveal]').filter((el) => el.matches('h1, h2, h3'));
  const kids = all('[data-slot] > [data-variant]').flatMap((v) => [...v.children] as HTMLElement[]);
  const blocks = [...new Set([...all('[data-reveal]'), ...all('.about-bio, .contact-lead, .contact-row'), ...kids])].filter(
    (el) => !heads.includes(el) && shown(el) && !el.closest('[data-slot="gallery"]') && !el.querySelector('[data-piece]'),
  ).filter((el, _, list) => !list.some((o) => o !== el && el.contains(o))); // a wrapper whose parts reveal one by one stays still
  const art = all<HTMLImageElement>('[data-slot="gallery"] [data-piece] img, [data-slot="commissions"] img');
  return { heads: heads.filter((e) => !e.closest('[data-slot="gallery"]') || !e.querySelector('[data-piece]')), blocks, art };
}

export const mount: Mount = (root, api) => {
  if (api.reduced) return;
  const { heads, blocks, art } = targets(root);
  const ctx = gsap.context(() => {
    const one = (list: HTMLElement[], from: gsap.TweenVars, to: gsap.TweenVars) => {
      list = list.filter((el) => !gone(el));
      gsap.set(list, from);
      ScrollTrigger.batch(list, { start: 'top 85%', once: true, onEnter: (els) => gsap.to(els, { ...to, clearProps: 'transform,opacity' }) });
    };
    one(art, { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.2, ease: 'expo.out', stagger: 0.12 });
    one(blocks, { scale: 0.92, opacity: 0 }, { scale: 1, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.08 });
    // headings grow in from their left edge: starting larger would push them past the screen
    one(heads, { scale: 0.8, opacity: 0, transformOrigin: '0% 50%' }, { scale: 1, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.08 });
  }, root);
  return () => ctx.revert();
};
