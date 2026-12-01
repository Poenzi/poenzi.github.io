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
    layer = document.createElement('div');
    layer.style.cssText = `position:fixed;inset:0;z-index:2147483001;pointer-events:none;opacity:0;background:${api.colors().bg};backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);`;
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    tl = gsap.timeline({ onComplete: () => (end(), target.setAttribute('tabindex', '-1'), target.focus({ preventScroll: true })) });
    tl.to(layer, { opacity: 1, duration: 0.3, ease: 'power1.in' })
      .call(() => api.jump(target))
      .to(layer, { opacity: 0, duration: 0.4, ease: 'power1.out' });
  };
  window.addEventListener('click', onClick, true);
  return () => {
    window.removeEventListener('click', onClick, true);
    end();
  };
};
