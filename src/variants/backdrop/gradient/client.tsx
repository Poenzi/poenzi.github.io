import { createRoot } from 'react-dom/client';
import Grainient from '../../../components/rb/Grainient/Grainient';
import type { Colors } from '../../../design/design';
import type { Mount } from '../../../design/types';

export const mount: Mount = (root, api) => {
  if (api.reduced) return;
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;inset:0';
  root.append(host);
  const view = createRoot(host);
  const draw = (c: Colors) => view.render(<Grainient colors={[c.wash[0], c.wash[1], c.wash[3], c.wash[2]]} speed={0.15} flow={0.5} interactive={false} clickSwirl={false} grainAmount={0.1} />);
  draw(api.colors());
  const stop = api.onColors(draw);
  return () => {
    stop();
    view.unmount();
    host.remove();
  };
};
