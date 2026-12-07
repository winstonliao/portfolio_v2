/**
 * Behavior of the horizontal nav strip (tablet/mobile, see NavStrip.astro).
 *
 * - Keeps the active item in line with the start of the page content (the list's start
 *   padding). The list spans the full width, so the item before it stays visible. The strip only moves when the active section changes (the `sectionchange`
 *   event from sectionNav.ts), never while the page scrolls, so a visitor can still scroll
 *   it by hand in between. On the hero it returns to the start.
 * - Marks the strip `data-stuck` once it sticks under the header (small size) and removes
 *   it while it sits at the bottom of the hero (large size).
 * - Marks the list `data-at-start` when it's scrolled to the start; the ↩ button at the end
 *   of the list shows otherwise. It goes to the first item's section, like clicking it.
 *
 * Markup contract:
 *   <nav data-strip>
 *     <ul data-nav-strip> … <a href="#mobi" data-nav-link> … <button data-strip-return> … </ul>
 *   </nav>
 * The list is the horizontal scroll container and the offset parent of its links.
 */
import type { SectionChangeDetail } from './sectionNav';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function initNavStrip(): void {
  const foundList = document.querySelector<HTMLElement>('[data-nav-strip]');
  const foundNav = foundList?.closest<HTMLElement>('[data-strip]');
  if (!foundList || !foundNav) return;
  const list: HTMLElement = foundList;
  const nav: HTMLElement = foundNav;

  const links = () => Array.from(list.querySelectorAll<HTMLAnchorElement>('a[data-nav-link]'));
  /** The list's start padding: where the first item starts and the active item is kept */
  const inset = () => parseFloat(getComputedStyle(list).paddingInlineStart) || 0;
  const activeLink = () => links().find((link) => link.hasAttribute('aria-current'));
  const behavior = (smooth: boolean): ScrollBehavior =>
    smooth && !reducedMotion.matches ? 'smooth' : 'instant';

  /**
   * Room after the last item, so even the last one can be scrolled to the left edge.
   * Its width depends on the strip and font sizes, so it's measured, not set in CSS.
   * Layout sizes (offsetWidth) ignore the hero scale transform.
   */
  function updateEndSpace(): void {
    const last = links().at(-1)?.parentElement;
    if (!last) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const space = Math.max(0, list.clientWidth - inset() - last.offsetWidth - gap);
    list.style.setProperty('--strip-end-space', `${space}px`);
  }

  function align(link: HTMLAnchorElement | undefined, smooth: boolean): void {
    // Hidden (desktop): nothing to align
    if (list.clientWidth === 0) return;
    // offsetLeft is in layout pixels, like scrollLeft, so the hero scale doesn't skew it.
    // It includes the list's start padding, which the active item is kept in line with.
    const left = link ? link.offsetLeft - inset() : 0;
    if (Math.abs(left - list.scrollLeft) < 1) return;
    list.scrollTo({ left, behavior: behavior(smooth) });
  }

  function updateStuck(): void {
    const stickyTop = parseFloat(getComputedStyle(nav).top);
    if (Number.isNaN(stickyTop)) return;
    nav.toggleAttribute('data-stuck', nav.getBoundingClientRect().top <= stickyTop + 1);
  }

  function updateAtStart(): void {
    list.toggleAttribute('data-at-start', list.scrollLeft < 1);
  }

  document.addEventListener('sectionchange', (event: CustomEvent<SectionChangeDetail>) => {
    align(
      links().find((link) => link.hash === `#${event.detail.id}`),
      true,
    );
  });

  list.addEventListener('click', (event) => {
    // ↩ goes to the first item, as if it was clicked: the section nav runs the jump and
    // marks it active, and its sectionchange event scrolls the strip back to the start
    if ((event.target as Element | null)?.closest('[data-strip-return]')) {
      links()[0]?.click();
    }
  });
  list.addEventListener('scroll', updateAtStart, { passive: true });

  let scrollFrame = 0;
  window.addEventListener(
    'scroll',
    () => {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        updateStuck();
      });
    },
    { passive: true },
  );

  // A resize changes the item and end-space widths, so realign at once
  let resizeFrame = 0;
  window.addEventListener(
    'resize',
    () => {
      if (resizeFrame) return;
      resizeFrame = requestAnimationFrame(() => {
        resizeFrame = 0;
        updateEndSpace();
        updateStuck();
        align(activeLink(), false);
      });
    },
    { passive: true },
  );

  updateEndSpace();
  updateStuck();
  align(activeLink(), false);
  updateAtStart();
  // Turn on the size animation only after the first measurement
  requestAnimationFrame(() => nav.setAttribute('data-ready', ''));

  // Web fonts change the item widths once they load
  void document.fonts.ready.then(() => {
    updateEndSpace();
    align(activeLink(), false);
  });
}
