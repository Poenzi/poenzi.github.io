import { createRoot } from 'react-dom/client';
import SplashCursor from '../../../components/rb/SplashCursor/SplashCursor';
import type { Mount } from '../../../design/types';

export const mount: Mount = (_root, api) => {
  if (api.reduced || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:30;overflow:hidden;';
  host.setAttribute('aria-hidden', 'true');
  document.body.appendChild(host);
  const root = createRoot(host);
  const draw = () => {
    const c = api.colors();
    // on a dark page the dye shows only as bright as its brightest channel, so it uses the light colors
    root.render(<SplashCursor colors={c.dark ? [c.accent, c.ink] : [c.accent, c.wash[1], c.wash[3]]} rainbow={false} intensity={c.dark ? 0.9 : 0.45} trail={0.5} theme={c.dark ? 'dark' : 'light'} zIndex={0} />);
  };
  draw();
  const off = api.onColors(draw);
  return () => {
    off();
    root.unmount();
    host.remove();
  };
};
