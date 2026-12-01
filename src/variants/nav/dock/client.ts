import type { Mount } from '../../../design/types';
import { ScrollTrigger } from '../../../lib/smooth';

export const mount: Mount = (root) => {
  const dock = root.querySelector<HTMLElement>('.dock')!;
  const links = [...root.querySelectorAll<HTMLAnchorElement>('nav a')];

  const st = ScrollTrigger.create({
    start: 0,
    end: 'max',
    onUpdate: (self) => dock.classList.toggle('is-away', self.direction === 1 && self.scroll() > 200),
  });

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        links.forEach((a) => (a.getAttribute('href') === `#${e.target.id}` ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      }
    },
    { rootMargin: '-45% 0px -50% 0px' },
  );
  links.forEach((a) => {
    const el = document.querySelector(a.getAttribute('href')!);
    if (el) io.observe(el);
  });

  return () => {
    st.kill();
    io.disconnect();
    dock.classList.remove('is-away');
    links.forEach((a) => a.removeAttribute('aria-current'));
  };
};
