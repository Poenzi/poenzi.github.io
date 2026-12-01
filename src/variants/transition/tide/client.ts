import type { Mount } from '../../../design/types';
import { gsap } from '../../../lib/smooth';

const WAVES = [
  'M0 16 C14 4 26 4 40 15 S66 28 80 14 S94 6 100 12 L100 30 L0 30 Z',
  'M0 10 C12 22 28 24 42 12 S70 2 84 14 S96 20 100 14 L100 30 L0 30 Z',
  'M0 14 C16 26 30 22 46 12 S72 4 86 16 S96 22 100 10 L100 30 L0 30 Z',
];
// yPercent 50 = just below the screen, -15 = covering, 50 again = back down
const band = (fill: string, d: string) =>
  `<div style="position:absolute;left:0;top:0;width:100%;will-change:transform"><svg viewBox="0 0 100 30" preserveAspectRatio="none" style="display:block;width:100%;height:30vh"><path d="${d}" fill="${fill}"/></svg><div style="height:140vh;margin-block:-1px;background:${fill}"></div><svg viewBox="0 0 100 30" preserveAspectRatio="none" style="display:block;width:100%;height:30vh;transform:scaleY(-1)"><path d="${d}" fill="${fill}"/></svg></div>`;

export const mount: Mount = (_root, api) => {
  if (api.reduced) return;
  const html = document.documentElement;
  let busy = false;
  let layer: HTMLElement | undefined;
  let tl: gsap.core.Timeline | undefined;
  const end = () => {
    tl?.kill();
    layer?.remove();
    html.style.overflow = '';
    busy = false;
  };

  const onClick = (e: MouseEvent) => {
    const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const id = a.getAttribute('href')!.slice(1);
    const target = id === 'top' ? document.body : document.getElementById(id);
    if (!target) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (busy) return;
    busy = true;
    html.style.overflow = 'hidden';
    const c = api.colors();
    layer = document.createElement('div');
    layer.style.cssText = 'position:fixed;inset:0;z-index:2147483001;pointer-events:none;overflow:hidden;';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = [c.wash[3], c.surface, c.bg].map((fill, i) => band(fill, WAVES[i])).join('');
    document.body.appendChild(layer);
    const bands = [...layer.children]; // back to front: the last one is the page color
    tl = gsap.timeline({ onComplete: () => (end(), target.setAttribute('tabindex', '-1'), target.focus({ preventScroll: true })) });
    tl.fromTo(bands, { yPercent: 50 }, { yPercent: -15, duration: 0.37, ease: 'power2.in', stagger: 0.08 })
      .call(() => api.jump(target))
      .to([...bands].reverse(), { yPercent: 50, duration: 0.39, ease: 'power2.out', stagger: 0.08 });
  };
  window.addEventListener('click', onClick, true);
  return () => {
    window.removeEventListener('click', onClick, true);
    end();
  };
};
