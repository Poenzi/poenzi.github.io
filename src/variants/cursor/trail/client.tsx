import { createRoot } from 'react-dom/client';
import ImageTrail from '../../../components/rb/ImageTrail/ImageTrail';
import type { Mount } from '../../../design/types';

// Descendant selector on purpose: a pinned gallery is wrapped in a pin-spacer, so it is not a direct child of its slot.
const SHOWN = '[data-slot="gallery"] [data-variant]:not([hidden])';

export const mount: Mount = (_root, api) => {
  if (api.reduced || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:30;overflow:hidden;';
  host.setAttribute('aria-hidden', 'true');
  document.body.appendChild(host);
  const root = createRoot(host);
  let shown: Element | null = null;
  let count = -1;

  // Read the URLs from whichever gallery is showing; render again only when the gallery or its piece count changed.
  const sync = () => {
    const view = document.querySelector(SHOWN);
    const imgs = view ? [...view.querySelectorAll<HTMLImageElement>('[data-piece] img')] : [];
    if (view === shown && imgs.length === count) return;
    shown = view;
    count = imgs.length;
    const urls = imgs.map((img) => img.currentSrc || img.src).filter(Boolean).slice(0, 8);
    root.render(urls.length < 2 ? null : <ImageTrail items={urls} size="9rem" aspectRatio={1} radius={0} threshold={90} lifetime={0.5} rotation={8} />);
  };
  sync();
  window.addEventListener('mousemove', sync);
  return () => {
    window.removeEventListener('mousemove', sync);
    root.unmount();
    host.remove();
  };
};
