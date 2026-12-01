// Small behaviors every template shares.

/** Buttons with data-copy put that text on the clipboard and say so for a moment. */
export function bindCopy() {
  document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) =>
    btn.addEventListener('click', async () => {
      const label = btn.textContent;
      try {
        await navigator.clipboard.writeText(btn.dataset.copy!);
        btn.textContent = 'Copied';
      } catch {
        // the Clipboard API only exists on https and localhost; the old copy command still works elsewhere, e.g. over a LAN IP
        const area = document.body.appendChild(Object.assign(document.createElement('textarea'), { value: btn.dataset.copy!, readOnly: true }));
        area.style.cssText = 'position:fixed;opacity:0;pointer-events:none';
        area.select();
        btn.textContent = document.execCommand('copy') ? 'Copied' : 'Select the text above';
        area.remove();
        btn.focus();
      }
      setTimeout(() => (btn.textContent = label), 2200);
    }),
  );
}

/**
 * Wires the Colored / Sketches / All buttons inside `root` to the `[data-category]` items inside it, and applies the one pressed in the markup right away.
 * Pass `around` to animate the change: it receives `apply`, which does the actual hiding.
 * Returns a cleanup function.
 */
export function bindFilters(root: HTMLElement, around?: (apply: () => void) => void): () => void {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const say = root.querySelector<HTMLElement>('[data-announce]');
  const stop = new AbortController();
  const show = (f: string) => root.querySelectorAll<HTMLElement>('[data-category]').forEach((el) => (el.hidden = f !== 'all' && el.dataset.category !== f));
  show(buttons.find((b) => b.getAttribute('aria-pressed') === 'true')?.dataset.filter ?? 'all');
  for (const btn of buttons) {
    btn.addEventListener(
      'click',
      () => {
        const f = btn.dataset.filter!;
        const apply = () => show(f);
        buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        around ? around(apply) : apply();
        if (say) say.textContent = f === 'all' ? 'Showing all work' : `Showing ${f} work`;
        document.dispatchEvent(new Event('design:layout'));
      },
      { signal: stop.signal },
    );
  }
  return () => stop.abort();
}
