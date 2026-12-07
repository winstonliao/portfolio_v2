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

export default function Menu({ children, openIcon, closeIcon }: MenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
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
    document.addEventListener('sectionnavigate', close);
    desktop.addEventListener('change', onDesktop);
    return () => {
      document.removeEventListener('sectionnavigate', close);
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
        onClose={() => {
          setOpen(false);
          // The dialog only restores focus to an element that had it, and Safari doesn't
          // focus buttons on click. After a nav pick, the jump then moves focus to the section.
          buttonRef.current?.focus();
        }}
      >
        <button className={styles.close} type="button" aria-label="Close menu" onClick={close}>
          {closeIcon}
        </button>
        <div className={styles.nav}>{children}</div>
      </dialog>
    </>
  );
}
