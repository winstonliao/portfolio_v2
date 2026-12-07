/**
 * Behavior of the horizontal nav strip (tablet/mobile, see NavStrip.astro).
 *
 * - Keeps the active item in line with the start of the page content (the list's start
 *   padding). The list spans the full width, so the item before it stays visible. The strip
 *   only moves when the active section changes (the `sectionchange` event from
 *   sectionNav.ts), gliding to the new item over GLIDE_MS, never while the page scrolls, so
 *   a visitor can still scroll it by hand in between. On the hero it returns to the start.
 * - Marks the strip `data-stuck` once it sticks under the header and removes it while it
 *   sits at the bottom of the hero.
 * - Sizes the strip from the scroll position (--strip-scale): large (HERO_SCALE) at the
 *   bottom of the hero, shrinking evenly over the last SHRINK_SHARE of the viewport's
 *   height before it sticks; small once stuck. The large list, which grows upward, never
 *   reaches past the header's bottom edge.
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

/** How long the strip glides to a newly active item: slower than the browser's smooth
 *  scroll, so the move reads alongside the item's color change (--duration-slow) */
const GLIDE_MS = 600;

/** The strip's size at the bottom of the hero, relative to its stuck size */
const HERO_SCALE = 2;

/** How much scrolling the strip shrinks over, as a share of the viewport's height */
const SHRINK_SHARE = 1 / 4;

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

  let glideFrame = 0;

  function stopGlide(): void {
    if (glideFrame) cancelAnimationFrame(glideFrame);
    glideFrame = 0;
  }

  /** Scrolls the list to `left` over GLIDE_MS, easing out (fast start, gentle stop) */
  function glideTo(left: number): void {
    stopGlide();
    const start = list.scrollLeft;
    const distance = left - start;
    const startTime = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / GLIDE_MS);
      list.scrollLeft = start + distance * (1 - (1 - progress) ** 3);
      glideFrame = progress < 1 ? requestAnimationFrame(step) : 0;
    };
    glideFrame = requestAnimationFrame(step);
  }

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
    if (Math.abs(left - list.scrollLeft) < 1) {
      stopGlide();
      return;
    }
    if (smooth && !reducedMotion.matches) {
      glideTo(left);
    } else {
      stopGlide();
      list.scrollTo({ left, behavior: 'instant' });
    }
  }

  /**
   * The list is scaled from its bottom edge, so at scale s it reaches (s - 1) × its height
   * above its own top. The strip's top padding sits under the header's bottom padding, so
   * the list's top is level with the header's bottom edge once stuck, and `distance` (how
   * far the strip still is from sticking) above it before then.
   *
   * The scale falls evenly from HERO_SCALE to 1 over the last `span` of that distance. A
   * span of at least (HERO_SCALE - 1) × the list's height keeps the list's top at or below
   * the header's bottom edge. It's no longer than the distance at the top of the page, so
   * the strip still starts at full size when the hero is short.
   */
  function updateStuck(): void {
    const stickyTop = parseFloat(getComputedStyle(nav).top);
    if (Number.isNaN(stickyTop)) return;
    const distance = nav.getBoundingClientRect().top - stickyTop;
    nav.toggleAttribute('data-stuck', distance <= 1);
    const height = list.offsetHeight;
    if (height === 0 || distance <= 0) {
      nav.style.setProperty('--strip-scale', '1');
      return;
    }
    // Until it sticks, the strip moves with the page, so this is its distance at the top
    const distanceAtTop = distance + window.scrollY;
    const span = Math.max(
      (HERO_SCALE - 1) * height,
      Math.min(window.innerHeight * SHRINK_SHARE, distanceAtTop),
    );
    const scale = 1 + (HERO_SCALE - 1) * Math.min(1, distance / span);
    nav.style.setProperty('--strip-scale', String(scale));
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
  // A visitor scrolling the strip by hand takes over from a glide in progress
  for (const type of ['pointerdown', 'wheel', 'touchstart'] as const) {
    list.addEventListener(type, stopGlide, { passive: true });
  }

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

  // Web fonts change the item widths once they load
  void document.fonts.ready.then(() => {
    updateEndSpace();
    align(activeLink(), false);
  });
}
