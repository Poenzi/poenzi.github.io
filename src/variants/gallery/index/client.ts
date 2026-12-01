import type { Mount } from '../../../design/types';
import { gsap } from '../../../lib/smooth';
import { bindFilters } from '../../../lib/ui';

const LIVE = '(min-width: 900px) and (prefers-reduced-motion: no-preference)';

export const mount: Mount = (root) => {
  const rows = [...root.querySelectorAll<HTMLElement>('.row')];
  const arts = [...root.querySelectorAll<HTMLElement>('.art')];
  // the visible link is the preview art on desktop and the row thumbnail on phones
  const open = (e: Event) => {
    const t = e.target as Element;
    const i = rows.indexOf(t.closest<HTMLElement>('.row')!);
    if (t.closest('.open') && i >= 0) [arts[i], rows[i]].map((el) => el.querySelector('a')).find((a) => a?.offsetParent)?.click();
  };
  root.addEventListener('click', open);
  let refresh: (() => void) | undefined;
  const mm = gsap.matchMedia();
  mm.add(LIVE, () => {
    let now = -1;
    const show = (i: number) => {
      if (i === now) return;
      now = i;
      rows.forEach((r, k) => r.classList.toggle('is-current', k === i));
      arts.forEach((a, k) => a.classList.toggle('is-current', k === i));
    };
    const first = () => Math.max(0, rows.findIndex((r) => !r.hidden));
    root.classList.add('is-live');
    show(first());
    const ac = new AbortController();
    rows.forEach((r, i) => {
      r.addEventListener('pointerenter', () => show(i), { signal: ac.signal });
      r.addEventListener('focusin', () => show(i), { signal: ac.signal });
    });
    refresh = () => {
      now = -1;
      show(first());
    };
    return () => {
      refresh = undefined;
      ac.abort();
      root.classList.remove('is-live');
      rows.forEach((r) => r.classList.remove('is-current'));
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
