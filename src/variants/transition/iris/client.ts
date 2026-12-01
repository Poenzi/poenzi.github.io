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
    const w = innerWidth;
    const h = innerHeight;
    // keyboard activation reports 0,0: grow from the link itself then
    const r0 = a.getBoundingClientRect();
    const x = e.clientX || r0.left + r0.width / 2;
    const y = e.clientY || r0.top + r0.height / 2;
    const s = { r: 0, x, y };
    layer = document.createElement('div');
    layer.style.cssText = `position:fixed;inset:0;z-index:2147483001;pointer-events:none;background:${api.colors().bg};`;
    layer.setAttribute('aria-hidden', 'true');
    const paint = () => (layer!.style.clipPath = `circle(${s.r}px at ${s.x}px ${s.y}px)`);
    paint();
    document.body.appendChild(layer);
    const full = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 2;
    tl = gsap.timeline({ onUpdate: paint, onComplete: () => (end(), target.setAttribute('tabindex', '-1'), target.focus({ preventScroll: true })) });
    tl.to(s, { r: full, duration: 0.45, ease: 'power2.in' })
      .call(() => api.jump(target))
      .to(s, { r: 0, x: w / 2, y: h / 2, duration: 0.55, ease: 'power2.out' });
  };
  window.addEventListener('click', onClick, true);
  return () => {
    window.removeEventListener('click', onClick, true);
    end();
  };
};
