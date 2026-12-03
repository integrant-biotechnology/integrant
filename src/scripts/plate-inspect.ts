/**
 * Plate inspection — the engineering-document hover on every card/hero
 * ProductPlate ([data-inspect]): a spotlight, crosshair and live X/Y
 * readout that follow the pointer across the drawing field.
 *
 * Wired only from initMotion() (so it sits behind the single reduced-motion
 * gate) and only on devices with a fine, hovering pointer. One delegated,
 * passive, rAF-throttled listener per page; the CSS does the drawing.
 * Hero plates add a 2.5x loupe ([data-plate-loupe]) on the same listener.
 */
export function initPlateInspect(): void {
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  let active: HTMLElement | null = null;
  let frame = 0;
  let last: PointerEvent | null = null;

  const fieldOf = (plate: HTMLElement) => plate.querySelector<HTMLElement>('.plate-field');

  const leave = () => {
    if (!active) return;
    active.removeAttribute('data-inspecting');
    active = null;
  };

  const paint = () => {
    frame = 0;
    const e = last;
    if (!e) return;
    const plate = (e.target as Element | null)?.closest<HTMLElement>('.product-plate[data-inspect]') ?? null;
    if (plate !== active) {
      leave();
      if (plate) {
        active = plate;
        plate.setAttribute('data-inspecting', '');
      }
    }
    if (!active) return;
    const field = fieldOf(active);
    if (!field) return;
    const r = field.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    // Over the caption strip: keep the layer, hide the crosshair
    if (x < 0 || x > 1 || y < 0 || y > 1) {
      active.removeAttribute('data-inspecting');
      return;
    }
    active.setAttribute('data-inspecting', '');
    active.style.setProperty('--mx', x.toFixed(4));
    active.style.setProperty('--my', y.toFixed(4));
    const coord = active.querySelector('[data-plate-coord]');
    if (coord) coord.textContent = `X ${x.toFixed(2)} · Y ${y.toFixed(2)}`;
    const loupe = active.querySelector<HTMLElement>('[data-plate-loupe]');
    if (loupe) magnify(loupe, field, r, e);
  };

  // Hero loupe: a static clone of the drawing at ZOOM, offset so the point
  // under the pointer sits at the lens centre. Cloned lazily on first use
  // (after any draw-on has run) with the draw-on's inline dash styles
  // stripped, so the magnified view is always the finished drawing.
  const ZOOM = 2.5;
  const magnify = (loupe: HTMLElement, field: HTMLElement, fieldRect: DOMRect, e: PointerEvent) => {
    const source = field.querySelector<SVGSVGElement>('svg.plate-drawing');
    if (!source) return;
    let clone = loupe.querySelector('svg');
    if (!clone) {
      clone = source.cloneNode(true) as SVGSVGElement;
      clone.removeAttribute('class');
      clone.removeAttribute('data-draw');
      clone.removeAttribute('data-drawing');
      clone.querySelectorAll('[style]').forEach((el) => el.removeAttribute('style'));
      loupe.append(clone);
      loupe.setAttribute('data-ready', '');
    }
    const s = source.getBoundingClientRect();
    const px = e.clientX - fieldRect.left;
    const py = e.clientY - fieldRect.top;
    const half = loupe.offsetWidth / 2;
    loupe.style.setProperty('--lx', px.toFixed(1));
    loupe.style.setProperty('--ly', py.toFixed(1));
    clone.style.width = `${(s.width * ZOOM).toFixed(1)}px`;
    clone.style.height = `${(s.height * ZOOM).toFixed(1)}px`;
    clone.style.left = `${(half - (e.clientX - s.left) * ZOOM).toFixed(1)}px`;
    clone.style.top = `${(half - (e.clientY - s.top) * ZOOM).toFixed(1)}px`;
  };

  document.addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      last = e;
      if (!frame) frame = requestAnimationFrame(paint);
    },
    { passive: true },
  );
  document.addEventListener('pointerleave', leave, { passive: true });
  window.addEventListener('blur', leave);
}
