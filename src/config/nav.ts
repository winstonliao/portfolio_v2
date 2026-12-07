/**
 * Site navigation, shared by the desktop sidebar, the tablet/mobile nav strip and the menu
 * overlay. The site is a single page: each item links to a section on it, and the `id`
 * doubles as that section's element id. Order matches the Figma design and the page.
 */

export type WorkNavId = 'mobi' | 'valdera' | 'client-work';
export type SectionNavId = 'education' | 'projects' | 'about';
export type NavId = WorkNavId | SectionNavId;

/** Element id of the hero section at the top of the page (no nav item is active there) */
export const HERO_ID = 'top';

export interface WorkNavItem {
  id: WorkNavId;
  label: string;
  /** CSS custom property holding the brand tile color */
  brandColor: string;
}

export interface SectionNavItem {
  id: SectionNavId;
  label: string;
}

export const workNav: readonly WorkNavItem[] = [
  { id: 'mobi', label: 'Mobi', brandColor: 'var(--color-brand-mobi)' },
  { id: 'valdera', label: 'Valdera', brandColor: 'var(--color-brand-valdera)' },
  { id: 'client-work', label: 'Client Work', brandColor: 'var(--color-brand-client-work)' },
];

export const sectionNav: readonly SectionNavItem[] = [
  { id: 'education', label: 'Education' },
  { id: 'projects', label: 'Projects' },
  { id: 'about', label: 'About' },
];

/** All nav ids in page order */
export const navIds: readonly NavId[] = [...workNav, ...sectionNav].map((item) => item.id);

/** In-page link to a section */
export const sectionHref = (id: string) => `#${id}`;
