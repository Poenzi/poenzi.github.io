import { gsap } from '../../../lib/smooth';
import type { Mount } from '../../../design/types';

const COUNT = 7;

export const mount: Mount = (_root, api) => {
  const cover = document.getElementById('intro-cover');
  if (api.reduced) return void cover?.remove();
  const c = api.colors();
  const html = document.documentElement;
  const prevOverflow = html.style.overflow;
  const overlay = document.createElement('div');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.style.cssText = 'position:fixed;inset:0;z-index:2147483001;pointer-events:auto;overflow:hidden;';
  const back = document.createElement('div');
  back.style.cssText = `position:absolute;inset:0;background:${c.bg};`;
  overlay.appendChild(back);
  const w = Math.min(Math.max(innerWidth * 0.16, 90), 170);
  const h = w * 1.35;
  const cards = Array.from({ length: COUNT }, () => {
    const el = document.createElement('div');
    el.style.cssText = `position:absolute;left:50%;top:50%;width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px;background:${c.surface};border:1px solid ${c.line};will-change:transform;`;
    overlay.appendChild(el);
    return el;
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
  const spread = Math.min(40, (innerWidth * 0.7) / COUNT);
  const t = (i: number) => i - (COUNT - 1) / 2;
  const stage = () => document.querySelector('[data-slot="hero"] .stage')?.getBoundingClientRect();
  const ctx = gsap.context(() => {
    gsap.set(cards, { y: innerHeight, rotation: (i: number) => t(i) * 25 });
    tl = gsap.timeline({ onComplete: finish });
    tl.to(cards, { y: (i: number) => Math.abs(t(i)) * 8, x: (i: number) => t(i) * spread, rotation: (i: number) => t(i) * 8, duration: 0.8, ease: 'power3.out', stagger: 0.08 }, 0.1)
      .to(back, { opacity: 0, duration: 0.7, ease: 'power1.inOut' }, 1.35)
      .to(
        cards,
        {
          x: () => {
            const r = stage();
            return r ? r.left + r.width / 2 - innerWidth / 2 : 0;
          },
          y: () => {
            const r = stage();
            return r ? r.top + r.height / 2 - innerHeight / 2 : 0;
          },
          scale: 0.6,
          opacity: 0,
          duration: 0.7,
          ease: 'power2.inOut',
        },
        1.35,
      );
  }, overlay);
  addEventListener('pointerdown', skip, true);
  addEventListener('keydown', skip, true);
  return () => {
    ctx.revert();
    finish();
  };
};
