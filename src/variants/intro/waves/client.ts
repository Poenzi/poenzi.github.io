import { gsap } from '../../../lib/smooth';
import type { Mount } from '../../../design/types';

const NS = 'http://www.w3.org/2000/svg';

// 1440 x 1200 box stretched to the band: filled body with a wavy bottom edge around y = 1000
function wavePath(phase: number) {
  let d = 'M0 0H1440V' + (1000 + 45 * Math.sin(phase + 3 * Math.PI)).toFixed(1);
  for (let x = 1440; x >= 0; x -= 20) d += `L${x} ${(1000 + 45 * Math.sin((x / 1440) * 3 * Math.PI + phase)).toFixed(1)}`;
  return d + 'Z';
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
  const fills = [c.wash[3], c.wash[1], c.surface, c.bg];
  const bands = fills.map((fill, i) => {
    const band = document.createElement('div');
    band.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:120vh;will-change:transform;';
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 1440 1200');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.style.cssText = 'display:block;width:100%;height:100%;';
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', wavePath(i * 1.7));
    path.setAttribute('fill', fill);
    svg.appendChild(path);
    band.appendChild(svg);
    overlay.appendChild(band);
    return band;
  });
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
    tl.to([...bands].reverse(), { y: '-125vh', duration: 1.2, ease: 'power2.inOut', stagger: 0.2 }, 0.1);
  }, overlay);
  addEventListener('pointerdown', skip, true);
  addEventListener('keydown', skip, true);
  return () => {
    ctx.revert();
    finish();
  };
};
