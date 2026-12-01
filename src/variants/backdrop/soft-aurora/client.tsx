import { createRoot } from 'react-dom/client';
import SoftAurora from '../../../components/rb/SoftAurora/SoftAurora';
import type { Colors } from '../../../design/design';
import type { Mount } from '../../../design/types';

export const mount: Mount = (root, api) => {
  if (api.reduced) return;
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;inset:0';
  root.append(host);
  const view = createRoot(host);
  const draw = (c: Colors) => view.render(<SoftAurora color1={c.wash[1]} color2={c.wash[3]} spectrum={0} speed={0.4} enableMouseInteraction={false} clickPulse={false} lightMode={!c.dark} />);
  draw(api.colors());
  const stop = api.onColors(draw);
  return () => {
    stop();
    view.unmount();
    host.remove();
  };
};
