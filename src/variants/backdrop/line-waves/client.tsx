import { createRoot } from 'react-dom/client';
import LineWaves from '../../../components/rb/LineWaves/LineWaves';
import type { Colors } from '../../../design/design';
import type { Mount } from '../../../design/types';

export const mount: Mount = (root, api) => {
  if (api.reduced) return;
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;inset:0';
  root.append(host);
  const view = createRoot(host);
  const draw = (c: Colors) => view.render(<LineWaves color1={c.line} color2={c.wash[1]} color3={c.wash[3]} colorCycleSpeed={0.5} brightness={0.7} enableMouseInteraction={false} clickRipple={false} lightMode={!c.dark} />);
  draw(api.colors());
  const stop = api.onColors(draw);
  return () => {
    stop();
    view.unmount();
    host.remove();
  };
};
