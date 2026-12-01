import { createRoot } from 'react-dom/client';
import Threads from '../../../components/rb/Threads/Threads';
import type { Colors } from '../../../design/design';
import type { Mount } from '../../../design/types';

export const mount: Mount = (root, api) => {
  if (api.reduced) return;
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;inset:0';
  root.append(host);
  const view = createRoot(host);
  const draw = (c: Colors) => view.render(<Threads color={c.line} accentColor={c.wash[3]} lineCount={170} amplitude={2.4} distance={0.8} speed={0.25} thickness={0.7} brightness={2.2} enableMouseInteraction={false} />);
  draw(api.colors());
  const stop = api.onColors(draw);
  return () => {
    stop();
    view.unmount();
    host.remove();
  };
};
