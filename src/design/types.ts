import type { Colors } from './design.ts';

/** Each variant folder exports this from meta.ts so the control panel can list it. */
export interface Meta {
  label: string;
}

export interface DesignApi {
  /** the colors on screen right now, as hex */
  colors(): Colors;
  /** run `fn` whenever the colors change; returns a function that stops listening */
  onColors(fn: (colors: Colors) => void): () => void;
  /** the visitor asked for reduced motion: skip animation, show the end state */
  reduced: boolean;
  /** move to an element right away, below the navigation, with no smooth scroll: for transitions that cover the screen first */
  jump(target: Element): void;
}

/**
 * A variant's client.ts exports `mount`. It gets the variant's root element and must return a cleanup
 * function that undoes everything it started (tweens, listeners, canvases), because variants get swapped live.
 */
export type Mount = (root: HTMLElement, api: DesignApi) => void | (() => void);
