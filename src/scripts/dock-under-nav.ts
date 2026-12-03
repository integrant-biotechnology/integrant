/**
 * Docks a sticky local bar (the /products catalogue bar, the system-page
 * section bar) directly under the floating site nav while the nav shows, and
 * lets it rise to the top edge when the nav retracts on scroll-down.
 *
 * Writes --bar-shift (px) on `bar`; the bar's own CSS turns that into `top`.
 * Reads layout boxes, not the live rect: the header slides with a transform,
 * so at the moment data-hidden flips its rect is still mid-transition.
 */
export function dockUnderNav(bar: HTMLElement, overlap = 6): void {
  const header = document.querySelector<HTMLElement>('.site-nav');
  const shell = header?.querySelector<HTMLElement>('.nav-shell');
  if (!header || !shell) return;

  const sync = () => {
    const visible = header.dataset.hidden !== 'true';
    // `overlap` tucks the bar's top padding under the nav shell, leaving a
    // hairline gap between the two pills rather than a band.
    const bottom = visible ? shell.offsetTop + shell.offsetHeight - overlap : 0;
    bar.style.setProperty('--bar-shift', `${Math.max(0, Math.round(bottom))}px`);
  };
  sync();
  new MutationObserver(sync).observe(header, { attributes: true, attributeFilter: ['data-hidden', 'data-scrolled'] });
  // The shell's margin eases in when it detaches; re-read when it lands
  header.addEventListener('transitionend', sync);
  window.addEventListener('resize', sync, { passive: true });
}
