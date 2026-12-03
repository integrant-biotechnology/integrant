/**
 * Docks a sticky local bar (the /products catalogue bar, the system-page
 * section bar) a fixed gap under the floating site nav while the nav shows,
 * and lets it rise to the top edge when the nav retracts on scroll-down.
 *
 * `wrap` is the sticky element; its first child is the visible pill. Writes
 * --bar-top (px) on the wrap, which the .local-bar-wrap CSS uses as `top`.
 * Reads layout boxes, not the live rect: the header slides with a transform,
 * so at the moment data-hidden flips its rect is still mid-transition.
 */
const GAP = 8; // px between the nav pill and the bar pill
const REST = 12; // px: the wrap's top with the nav retracted (0.75rem)

export function dockUnderNav(wrap: HTMLElement): void {
  const header = document.querySelector<HTMLElement>('.site-nav');
  const shell = header?.querySelector<HTMLElement>('.nav-shell');
  const pill = wrap.firstElementChild as HTMLElement | null;
  if (!header || !shell || !pill) return;

  const sync = () => {
    const visible = header.dataset.hidden !== 'true';
    // The wrap's top padding sits above the pill, so subtract it to put the
    // pill itself GAP px under the nav shell.
    const top = visible ? shell.offsetTop + shell.offsetHeight + GAP - pill.offsetTop : REST;
    wrap.style.setProperty('--bar-top', `${Math.round(top)}px`);
  };
  sync();
  new MutationObserver(sync).observe(header, { attributes: true, attributeFilter: ['data-hidden', 'data-scrolled'] });
  // The shell's margin eases in when it detaches; re-read when it lands
  header.addEventListener('transitionend', sync);
  window.addEventListener('resize', sync, { passive: true });
}
