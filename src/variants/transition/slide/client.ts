import type { Mount } from '../../../design/types';
import { gsap } from '../../../lib/smooth';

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
    layer.innerHTML = `<div style="position:absolute;inset:0;background:${c.surface};box-shadow:inset 3px 0 0 ${c.accent},inset -3px 0 0 ${c.accent};will-change:transform"></div>`;
    document.body.appendChild(layer);
    const panel = layer.firstElementChild!;
    tl = gsap.timeline({ onComplete: () => (end(), target.setAttribute('tabindex', '-1'), target.focus({ preventScroll: true })) });
    tl.fromTo(panel, { xPercent: 100 }, { xPercent: 0, duration: 0.45, ease: 'power3.inOut' })
      .call(() => api.jump(target))
      .to(panel, { xPercent: -100, duration: 0.55, ease: 'power3.inOut' });
  };
  window.addEventListener('click', onClick, true);
  return () => {
    window.removeEventListener('click', onClick, true);
    end();
  };
};
