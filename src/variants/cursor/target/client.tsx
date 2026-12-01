import { createRoot } from 'react-dom/client';
import TargetCursor from '../../../components/rb/TargetCursor/TargetCursor';
import type { Mount } from '../../../design/types';

export const mount: Mount = (_root, api) => {
  if (api.reduced || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const host = document.createElement('div');
  host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:30;overflow:hidden;';
  host.setAttribute('aria-hidden', 'true');
  document.body.appendChild(host);
  const root = createRoot(host);
  const draw = () => root.render(<TargetCursor targetSelector="a, button, [data-lightbox], .chip" cursorColor={api.colors().ink} blendMode="normal" />);
  draw();
  const off = api.onColors(draw);
  return () => {
    off();
    root.unmount();
    host.remove();
  };
};
