/**
 * Keeps the active item of the horizontal nav strip (tablet/mobile) at the strip's left edge,
 * which lines up with the start of the page content.
 *
 * The strip only moves when the active section changes (the `sectionchange` event from
 * sectionNav.ts), never while the page scrolls, so a visitor can still scroll the strip
 * by hand in between. On the hero it returns to the start.
 *
 * Markup contract:
 *   <ul data-nav-strip> … <a href="#mobi" data-nav-link> … </ul>
 * The list is the horizontal scroll container (overflow-x: auto).
 */
import type { SectionChangeDetail } from './sectionNav';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function initNavStrip(): void {
  const found = document.querySelector<HTMLElement>('[data-nav-strip]');
  if (!found) return;
  const strip: HTMLElement = found;

  const links = () => Array.from(strip.querySelectorAll<HTMLAnchorElement>('a[data-nav-link]'));

  /**
   * Room after the last item, so even the last one can be scrolled to the left edge.
   * Its width depends on the strip and font sizes, so it's measured, not set in CSS.
   */
  function updateEndSpace(): void {
    const last = links().at(-1);
    if (!last) return;
    const gap = parseFloat(getComputedStyle(strip).columnGap) || 0;
    const space = Math.max(0, strip.clientWidth - last.offsetWidth - gap);
    strip.style.setProperty('--strip-end-space', `${space}px`);
  }

  function align(link: HTMLAnchorElement | undefined, smooth: boolean): void {
    // Hidden (desktop): nothing to align
    if (strip.clientWidth === 0) return;
    const left = link
      ? strip.scrollLeft + link.getBoundingClientRect().left - strip.getBoundingClientRect().left
      : 0;
    if (Math.abs(left - strip.scrollLeft) < 1) return;
    strip.scrollTo({ left, behavior: smooth && !reducedMotion.matches ? 'smooth' : 'instant' });
  }

  const activeLink = () => links().find((link) => link.hasAttribute('aria-current'));

  document.addEventListener('sectionchange', (event: CustomEvent<SectionChangeDetail>) => {
    align(
      links().find((link) => link.hash === `#${event.detail.id}`),
      true,
    );
  });

  // A resize changes the item and end-space widths, so realign at once
  let frame = 0;
  window.addEventListener(
    'resize',
    () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        updateEndSpace();
        align(activeLink(), false);
      });
    },
    { passive: true },
  );

  updateEndSpace();
  align(activeLink(), false);
  // Web fonts change the item widths once they load
  void document.fonts.ready.then(() => {
    updateEndSpace();
    align(activeLink(), false);
  });
}
