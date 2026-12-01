import { gsap } from '../../../lib/smooth';
import type { Mount } from '../../../design/types';

const SOFT = 90;

export const mount: Mount = (_root, api) => {
  const cover = document.getElementById('intro-cover');
  if (api.reduced) return void cover?.remove();
  const c = api.colors();
  const html = document.documentElement;
  const prevOverflow = html.style.overflow;
  const overlay = document.createElement('div');
  overlay.setAttribute('aria-hidden', 'true');
  overlay.style.cssText = `position:fixed;inset:0;z-index:2147483001;pointer-events:auto;overflow:hidden;background:${c.bg};`;
  const size = Math.ceil(Math.hypot(innerWidth, innerHeight) * 2.4);
  const circle = (color: string) => {
    const el = document.createElement('div');
    el.style.cssText = `position:absolute;left:50%;top:50%;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;border-radius:50%;background:radial-gradient(circle,${color} 62%,transparent 76%);will-change:transform;`;
    overlay.appendChild(el);
    return el;
  };
  const surface = circle(c.surface);
  const bg = circle(c.bg);
  const dot = circle(c.accent);
  document.body.appendChild(overlay);
  cover?.remove();
  html.style.overflow = 'hidden';

  const hole = { r: 0 };
  const rEnd = Math.hypot(innerWidth, innerHeight) / 2 + SOFT;
  // a hole needs a mask: clip-path alone can only keep a circle, not cut one out
  const open = () => {
    const m = `radial-gradient(circle at 50% 50%,transparent ${hole.r - SOFT}px,#000 ${hole.r}px)`;
    overlay.style.maskImage = m;
  };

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
    gsap.set([surface, bg, dot], { scale: 0 });
    tl = gsap.timeline({ onComplete: finish });
    tl.to(dot, { scale: 30 / size, duration: 0.3, ease: 'back.out(2)' }, 0)
      .to(surface, { scale: 1, duration: 0.8, ease: 'power2.in' }, 0.3)
      .to(dot, { scale: 0.4, opacity: 0, duration: 0.8, ease: 'power2.in' }, 0.3)
      .to(bg, { scale: 1, duration: 0.55, ease: 'power2.out' }, 0.8)
      .to(hole, { r: rEnd, duration: 0.85, ease: 'power3.inOut', onUpdate: open }, 1.2);
  }, overlay);
  addEventListener('pointerdown', skip, true);
  addEventListener('keydown', skip, true);
  return () => {
    ctx.revert();
    finish();
  };
};
