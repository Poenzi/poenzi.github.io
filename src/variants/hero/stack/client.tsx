import { createRoot } from 'react-dom/client';
import type { Mount } from '../../../design/types';
import Stack from '../../../components/rb/Stack/Stack';

interface Card { src: string; alt: string; w: number; h: number }

export const mount: Mount = (root, api) => {
  if (api.reduced) return;
  const stage = root.querySelector<HTMLElement>('.stage');
  if (!stage?.dataset.cards) return;
  const cards: Card[] = JSON.parse(stage.dataset.cards);
  const live = document.createElement('div');
  live.className = 'live';
  stage.append(live);
  stage.classList.add('is-live');
  const reactRoot = createRoot(live);
  reactRoot.render(
    <Stack
      layout="fan"
      visible={4}
      radius={0}
      shadow={false}
      cards={cards.map((c) => (
        <div key={c.src} className="fit" style={{ '--ar': c.w / c.h } as React.CSSProperties}>
          <img src={c.src} alt={c.alt} width={c.w} height={c.h} draggable={false} />
        </div>
      ))}
    />,
  );
  return () => {
    reactRoot.unmount();
    live.remove();
    stage.classList.remove('is-live');
  };
};
