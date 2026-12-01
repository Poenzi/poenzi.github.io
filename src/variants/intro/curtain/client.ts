import { gsap } from '../../../lib/smooth';
import type { Mount } from '../../../design/types';

const NS = 'http://www.w3.org/2000/svg';

// 400 x 1000 box: filled body with a gently waving right edge around x = 352
function edgePath() {
  let d = 'M0 0';
  for (let y = 0; y <= 1000; y += 20) d += `L${(352 + 16 * Math.sin((y / 1000) * 3 * Math.PI)).toFixed(1)} ${y}`;
  return d + 'L0 1000Z';
}

export const mount: Mount = (_root, api) => {
  const cover = document.getElementById('intro-cover');
  if (api.reduced) return void cover?.remove();
  const c = api.colors();
  const html = document.documentElement;
  const prevOverflow = html.style.overflow;
  const overlay = document.createElement('div');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483001;pointer-events:auto;';
  const half = (right: boolean) => {
    const el = document.createElement('div');
    el.style.cssText = `position:absolute;top:0;height:100%;width:60%;${right ? 'left:40%' : 'left:0'};will-change:transform;`;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 400 1000');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.style.cssText = `display:block;width:100%;height:100%;${right ? 'transform:scaleX(-1);' : ''}`;
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', edgePath());
    path.setAttribute('fill', c.bg);
    svg.appendChild(path);
    el.appendChild(svg);
    overlay.appendChild(el);
    return el;
  };
  const left = half(false);
  const right = half(true);
  const name = document.createElement('div');
  name.textContent = document.querySelector('[data-slot="hero"] h1')?.textContent?.trim() ?? '';
  name.style.cssText = `position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:0 1rem;font-family:var(--font-display);font-size:clamp(2.6rem,9vw,7.5rem);line-height:1;color:${c.ink};`;
  overlay.appendChild(name);
  document.body.appendChild(overlay);
  cover?.remove();
  html.style.overflow = 'hidden';

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    removeEventListener('pointerdown', skip, true);
    removeEventListener('keydown', skip, true);
    overlay.remove();
    html.style.overflow = prevOverflow;
  };
  const skip = () => tl.progress(1);
  let tl!: gsap.core.Timeline;
  const ctx = gsap.context(() => {
    tl = gsap.timeline({ onComplete: finish });
    tl.from(name, { opacity: 0, y: 14, duration: 0.5, ease: 'power2.out' }, 0)
      .to(name, { opacity: 0, y: -18, duration: 0.45, ease: 'power2.in' }, 0.95)
      .to(left, { xPercent: -105, duration: 1.0, ease: 'power3.inOut' }, 1.05)
      .to(right, { xPercent: 105, duration: 1.0, ease: 'power3.inOut' }, 1.05);
  }, overlay);
  addEventListener('pointerdown', skip, true);
  addEventListener('keydown', skip, true);
  return () => {
    ctx.revert();
    finish();
  };
};
