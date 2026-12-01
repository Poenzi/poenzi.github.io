import { createRoot } from 'react-dom/client';
import Aurora from '../../../components/rb/Aurora/Aurora';
import type { Colors } from '../../../design/design';
import type { Mount } from '../../../design/types';

export const mount: Mount = (root, api) => {
  if (api.reduced) return;
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;inset:0';
  root.append(host);
  const view = createRoot(host);
  const draw = (c: Colors) => view.render(<Aurora colorStops={[c.wash[1], c.wash[3], c.wash[2]]} speed={0.5} mouseInteraction={false} lightMode={!c.dark} />);
  draw(api.colors());
  const stop = api.onColors(draw);
  return () => {
    stop();
    view.unmount();
    host.remove();
  };
};
