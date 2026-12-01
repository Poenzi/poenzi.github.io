import type { Mount } from '../../../design/types';
import { gsap } from '../../../lib/smooth';

// A tall band: wavy top and bottom edges (30vh each) around a solid body (140vh). yPercent 50 = just below the screen, -15 = covering, -100 = gone above.
const band = (fill: string) =>
  `<div style="position:absolute;left:0;top:0;width:100%;will-change:transform"><svg viewBox="0 0 100 30" preserveAspectRatio="none" style="display:block;width:100%;height:30vh"><path d="M0 16 C14 4 26 4 40 15 S66 28 80 14 S94 6 100 12 L100 30 L0 30 Z" fill="${fill}"/></svg><div style="height:140vh;margin-block:-1px;background:${fill}"></div><svg viewBox="0 0 100 30" preserveAspectRatio="none" style="display:block;width:100%;height:30vh;transform:scaleY(-1)"><path d="M0 16 C14 4 26 4 40 15 S66 28 80 14 S94 6 100 12 L100 30 L0 30 Z" fill="${fill}"/></svg></div>`;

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
    layer.style.cssText = 'position:fixed;inset:0;z-index:2147483001;pointer-events:none;overflow:hidden;';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = band(api.colors().bg);
    document.body.appendChild(layer);
    const el = layer.firstElementChild!;
    tl = gsap.timeline({ onComplete: () => (end(), target.setAttribute('tabindex', '-1'), target.focus({ preventScroll: true })) });
    tl.fromTo(el, { yPercent: 50 }, { yPercent: -15, duration: 0.45, ease: 'power2.in' })
      .call(() => api.jump(target))
      .to(el, { yPercent: -100, duration: 0.55, ease: 'power2.out' });
  };
  window.addEventListener('click', onClick, true);
  return () => {
    window.removeEventListener('click', onClick, true);
    end();
  };
};
