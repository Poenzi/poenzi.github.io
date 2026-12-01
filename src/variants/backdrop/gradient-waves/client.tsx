import { createRoot } from 'react-dom/client';
import GradientWaves from '../../../components/rb/GradientWaves/GradientWaves';
import type { Colors } from '../../../design/design';
import type { Mount } from '../../../design/types';

export const mount: Mount = (root, api) => {
  if (api.reduced) return;
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;inset:0';
  root.append(host);
  const view = createRoot(host);
  const draw = (c: Colors) => view.render(<GradientWaves horizonColor={c.wash[2]} waveColor={c.wash[1]} crestColor={c.wash[3]} relief={3} fogDepth={10} brightness={1.8} sheen={0.5} backgroundColor={c.wash[0]} mouseInteraction={false} swellOnClick={false} lightMode={!c.dark} speed={0.3} />);
  draw(api.colors());
  const stop = api.onColors(draw);
  return () => {
    stop();
    view.unmount();
    host.remove();
  };
};
