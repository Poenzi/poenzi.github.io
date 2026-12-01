import { gsap } from '../../../lib/smooth';
import { SplitText } from 'gsap/SplitText';
import type { Mount } from '../../../design/types';

gsap.registerPlugin(SplitText);

const NS = 'http://www.w3.org/2000/svg';

// 1440 x 1200 box: filled body with a wavy bottom edge around y = 1000
function wavePath() {
  let d = 'M0 0H1440V1000';
  for (let x = 1440; x >= 0; x -= 20) d += `L${x} ${(1000 + 45 * Math.sin((x / 1440) * 3 * Math.PI)).toFixed(1)}`;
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
  overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483001;pointer-events:auto;will-change:transform;';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 1440 1200');
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:120vh;display:block;';
  const path = document.createElementNS(NS, 'path');
  path.setAttribute('d', wavePath());
  path.setAttribute('fill', c.bg);
  svg.appendChild(path);
  overlay.appendChild(svg);
  const box = document.createElement('div');
  box.style.cssText = 'position:absolute;inset:0;display:grid;place-content:center;padding:0 1rem;';
  const name = document.createElement('div');
  name.textContent = document.querySelector('[data-slot="hero"] h1')?.textContent?.trim() ?? '';
  name.style.cssText = `font-family:var(--font-display);font-size:clamp(2.8rem,10vw,8.5rem);line-height:1.1;text-align:center;color:${c.ink};`;
  const line = document.createElement('div');
  line.style.cssText = `height:2px;margin-top:0.6rem;background:${c.accent};transform-origin:left center;`;
  box.append(name, line);
  overlay.appendChild(box);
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
    const split = SplitText.create(name, { type: 'chars' });
    gsap.set(line, { scaleX: 0 });
    tl = gsap.timeline({ onComplete: finish });
    tl.from(split.chars, { opacity: 0, yPercent: 60, duration: 0.6, ease: 'power3.out', stagger: { amount: 0.6 } }, 0.1)
      .to(line, { scaleX: 1, duration: 0.7, ease: 'power2.inOut' }, 0.6)
      .to(overlay, { y: '-125vh', duration: 0.75, ease: 'power3.inOut' }, 1.45);
  }, overlay);
  addEventListener('pointerdown', skip, true);
  addEventListener('keydown', skip, true);
  return () => {
    ctx.revert();
    finish();
  };
};
