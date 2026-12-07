/**
 * Section navigation for the single-page site.
 *
 * - Scroll tracking: the section whose top has passed the "active line" (just below the
 *   sticky header/strip) is active. Every nav link pointing at it gets aria-current="true",
 *   so the sidebar, the strip and the menu overlay stay in sync. On the hero nothing is active.
 * - Clicks on nav links: fade the sections out, jump to the target while it's invisible,
 *   fade back in. With prefers-reduced-motion the jump happens without the fade.
 * - The URL hash follows the active section (replaceState, so scrolling adds no history).
 * - A `sectionchange` event (detail: { id }) fires on document whenever the active section
 *   changes, for components such as the nav strip.
 *
 * Markup contract (see SiteLayout.astro):
 *   sections:   <section id="mobi" data-section> inside [data-section-container]
 *   nav links:  <a href="#mobi" data-nav-link>
 */
import { HERO_ID } from '@config/nav';

export interface SectionChangeDetail {
  /** Id of the active section; HERO_ID when the hero is in view */
  id: string;
}

declare global {
  interface DocumentEventMap {
    /** The active section changed (scrolling or a jump) */
    sectionchange: CustomEvent<SectionChangeDetail>;
    /** A nav link was clicked and a jump is starting (e.g. so the menu overlay can close) */
    sectionnavigate: CustomEvent<SectionChangeDetail>;
  }
}

/** Distance below the section landing line that still counts as "in view", as a share of the
 *  remaining viewport. Smaller values switch later while scrolling down. */
const ACTIVE_LINE_RATIO = 0.3;
/** Fallback when the fade's transitionend never arrives (e.g. a hidden tab). Longer than
 *  both steps (--duration-base out, --duration-reveal in). */
const FADE_TIMEOUT_MS = 1000;

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function initSectionNav(): void {
  const container = document.querySelector<HTMLElement>('[data-section-container]');
  if (!container) return;

  const sections = Array.from(container.querySelectorAll<HTMLElement>('[data-section]'));
  if (sections.length === 0) return;

  for (const section of sections) {
    // Lets the section receive focus after a jump, without adding it to the tab order
    if (!section.hasAttribute('tabindex')) section.tabIndex = -1;
  }

  let activeId: string | null = null;
  let jumping = false;
  let frame = 0;

  const navLinks = () => document.querySelectorAll<HTMLAnchorElement>('a[data-nav-link]');

  function setActive(id: string): void {
    if (id === activeId) return;
    activeId = id;

    for (const link of navLinks()) {
      if (link.hash === `#${id}` && id !== HERO_ID) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    }

    const hash = id === HERO_ID ? '' : `#${id}`;
    if (location.hash !== hash) {
      history.replaceState(history.state, '', hash || location.pathname + location.search);
    }

    document.dispatchEvent(
      new CustomEvent<SectionChangeDetail>('sectionchange', { detail: { id } }),
    );
  }

  /** Which section is in view right now */
  function findActive(): string {
    const atBottom =
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (atBottom) return sections[sections.length - 1].id;

    const landing = parseFloat(getComputedStyle(sections[0]).scrollMarginTop) || 0;
    const line = landing + (window.innerHeight - landing) * ACTIVE_LINE_RATIO;

    let current = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= line) current = section;
      else break;
    }
    return current.id;
  }

  function onScroll(): void {
    if (jumping || frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      setActive(findActive());
    });
  }

  function fade(out: boolean): Promise<void> {
    return new Promise((resolve) => {
      const target = sections[0];
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        target.removeEventListener('transitionend', onEnd);
        resolve();
      };
      const onEnd = (event: TransitionEvent) => {
        if (event.target === target && event.propertyName === 'opacity') finish();
      };
      target.addEventListener('transitionend', onEnd);
      window.setTimeout(finish, FADE_TIMEOUT_MS);

      if (out) container!.setAttribute('data-fading', '');
      else container!.removeAttribute('data-fading');
    });
  }

  async function goTo(section: HTMLElement): Promise<void> {
    if (jumping) return;
    jumping = true;
    const animate = !reducedMotion.matches;

    try {
      if (animate) await fade(true);
      section.scrollIntoView({ behavior: 'instant', block: 'start' });
      setActive(section.id);
      // Move focus for keyboard and screen reader users without scrolling again
      section.focus({ preventScroll: true });
      if (animate) await fade(false);
    } finally {
      jumping = false;
      // The jump may land between sections (e.g. near the page end); settle on the truth
      setActive(findActive());
    }
  }

  function onClick(event: MouseEvent): void {
    if (event.defaultPrevented || event.button !== 0) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a[data-nav-link]');
    if (!link || !link.hash) return;

    const section = sections.find((s) => `#${s.id}` === link.hash);
    if (!section) return;

    event.preventDefault();
    document.dispatchEvent(
      new CustomEvent<SectionChangeDetail>('sectionnavigate', { detail: { id: section.id } }),
    );
    void goTo(section);
  }

  document.addEventListener('click', onClick);
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  // A hash typed into the address bar: the browser jumps; just resync
  window.addEventListener('hashchange', onScroll);

  setActive(findActive());
}
