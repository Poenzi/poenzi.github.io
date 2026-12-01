import { createRoot } from 'react-dom/client';
import GlowCursor from '../../../components/rb/GlowCursor/GlowCursor';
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
    root.render(<GlowCursor color={c.accent} intensity={0.6} glow={0.8} theme={c.dark ? 'dark' : 'light'} />);
  };
  draw();
  const off = api.onColors(draw);
  return () => {
    off();
    root.unmount();
    host.remove();
  };
};
