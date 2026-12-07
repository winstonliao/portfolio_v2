/**
 * Menu button and full-screen menu overlay for tablet and mobile (Tasks 3.7 and 3.8).
 *
 * The overlay is a native <dialog> opened with showModal(), which gives the focus trap,
 * Esc to close, an inert page behind it, and focus back on the menu button on close.
 * The nav inside it is server-rendered (passed in as children), so its links are ordinary
 * nav links: the section navigation script marks the active one and runs the fade-and-jump.
 * Picking one fires `sectionnavigate`, which closes the overlay first.
 *
 * Icons come in as slots from Astro (openIcon, closeIcon) so the SVGs aren't duplicated.
 */
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import styles from './Menu.module.css';

interface MenuProps {
  /** The nav shown in the overlay */
  children?: ReactNode;
  openIcon?: ReactNode;
  closeIcon?: ReactNode;
}

const DESKTOP_QUERY = '(min-width: 1280px)';

/** Hides the focus ring of a focused element until a key is pressed or it loses focus */
function quietFocus(element: HTMLElement): void {
  element.setAttribute('data-quiet-focus', '');
  const restore = () => {
    element.removeAttribute('data-quiet-focus');
    element.removeEventListener('blur', restore);
    document.removeEventListener('keydown', restore, true);
  };
  element.addEventListener('blur', restore);
  document.addEventListener('keydown', restore, true);
}

export default function Menu({ children, openIcon, closeIcon }: MenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  /** Whether the last interaction inside the overlay was a tap or click (not a key) */
  const pointerUsedRef = useRef(false);
  /** Set when a nav pick closes the overlay: the jump then focuses the section instead */
  const navigatingRef = useRef(false);
  const dialogId = useId();

  const close = () => dialogRef.current?.close();

  function show(): void {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    // showModal() focuses the first control, the close button, and iOS browsers draw a focus
    // ring on it even after a tap. Focus the dialog itself instead; Tab still reaches the
    // close button and the links, and Esc closes.
    dialog.focus();
    setOpen(true);
  }

  // Close when a nav item is picked, and when the window grows to the desktop layout
  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) close();
    };
    const onNavigate = () => {
      if (!dialogRef.current?.open) return;
      navigatingRef.current = true;
      // Closing the dialog briefly hands focus back to the menu button that opened it,
      // before onClose moves it away; keep the ring hidden for that moment
      if (buttonRef.current) quietFocus(buttonRef.current);
      close();
    };
    document.addEventListener('sectionnavigate', onNavigate);
    desktop.addEventListener('change', onDesktop);
    return () => {
      document.removeEventListener('sectionnavigate', onNavigate);
      desktop.removeEventListener('change', onDesktop);
    };
  }, []);

  // Lock page scrolling while the overlay is open
  useEffect(() => {
    document.documentElement.toggleAttribute('data-menu-open', open);
    return () => document.documentElement.removeAttribute('data-menu-open');
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        className={styles.button}
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls={dialogId}
        onClick={show}
      >
        {openIcon}
      </button>

      <dialog
        ref={dialogRef}
        id={dialogId}
        className={styles.overlay}
        tabIndex={-1}
        aria-label="Menu"
        onPointerDown={() => {
          pointerUsedRef.current = true;
        }}
        onKeyDown={() => {
          pointerUsedRef.current = false;
        }}
        onClose={() => {
          setOpen(false);
          // After a nav pick, leave the menu button alone: the jump moves focus to the
          // section once it lands, and focusing the button meanwhile shows its ring on iOS
          // for the length of the jump.
          if (navigatingRef.current) {
            navigatingRef.current = false;
            pointerUsedRef.current = false;
            (document.activeElement as HTMLElement | null)?.blur();
            return;
          }
          // Otherwise focus returns to the menu button. The dialog only restores focus to an
          // element that had it, and Safari doesn't focus buttons on click.
          const button = buttonRef.current;
          if (!button) return;
          // iOS browsers show a focus ring on it even when the overlay was closed with a tap.
          // Then ask for focus without a ring (focusVisible, where supported) and also hide
          // the ring in CSS, until a key is pressed or focus moves on.
          const tapped = pointerUsedRef.current;
          if (tapped) quietFocus(button);
          button.focus({ preventScroll: true, focusVisible: !tapped } as FocusOptions);
          pointerUsedRef.current = false;
        }}
      >
        <button
          className={styles.close}
          type="button"
          aria-label="Close menu"
          onClick={(event) => {
            // detail counts taps and clicks; it's 0 when Enter or Space pressed the button
            pointerUsedRef.current = event.detail > 0;
            close();
          }}
        >
          {closeIcon}
        </button>
        <div className={styles.nav}>{children}</div>
      </dialog>
    </>
  );
}
