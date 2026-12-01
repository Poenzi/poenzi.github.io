import type { Mount } from '../../../design/types';
import { gsap } from '../../../lib/smooth';
import { bindFilters } from '../../../lib/ui';

const LIVE = '(min-width: 900px) and (prefers-reduced-motion: no-preference)';

export const mount: Mount = (root) => {
  const blocks = [...root.querySelectorAll<HTMLElement>('.block')];
  const arts = [...root.querySelectorAll<HTMLElement>('.art')];
  // the visible link is the stage art on desktop and the block thumbnail on phones
  const open = (e: Event) => {
    const t = e.target as Element;
    const i = blocks.indexOf(t.closest<HTMLElement>('.block')!);
    if (t.closest('.open') && i >= 0) [arts[i], blocks[i]].map((el) => el.querySelector('a')).find((a) => a?.offsetParent)?.click();
  };
  root.addEventListener('click', open);
  let refresh: (() => void) | undefined;
  const mm = gsap.matchMedia();
  mm.add(LIVE, () => {
    let now = -1;
    const show = (i: number) => {
      if (i === now) return;
      now = i;
      blocks.forEach((b, k) => b.classList.toggle('is-current', k === i));
      arts.forEach((a, k) => a.classList.toggle('is-current', k === i));
    };
    const first = () => Math.max(0, blocks.findIndex((b) => !b.hidden));
    root.classList.add('is-live');
    show(first());
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && show(blocks.indexOf(e.target as HTMLElement))),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    blocks.forEach((b) => io.observe(b));
    refresh = () => {
      now = -1;
      show(first());
    };
    return () => {
      refresh = undefined;
      io.disconnect();
      root.classList.remove('is-live');
      blocks.forEach((b) => b.classList.remove('is-current'));
      arts.forEach((a) => a.classList.remove('is-current'));
    };
  });
  const stopFilters = bindFilters(root, (apply) => {
    apply();
    refresh?.();
  });
  return () => {
    stopFilters();
    root.removeEventListener('click', open);
    mm.revert();
  };
};
