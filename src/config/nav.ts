/**
 * Site navigation, shared by the desktop sidebar, the tablet/mobile nav strip and the menu
 * overlay. Order matches the Figma design.
 */

export type WorkNavId = 'mobi' | 'valdera' | 'client-work';
export type SectionNavId = 'education' | 'projects' | 'about';
export type NavId = WorkNavId | SectionNavId;

export interface WorkNavItem {
  id: WorkNavId;
  label: string;
  /** Site-relative path; pass through withBase() before rendering */
  href: string;
  /** CSS custom property holding the brand tile color */
  brandColor: string;
}

export interface SectionNavItem {
  id: SectionNavId;
  label: string;
  href: string;
}

export const workNav: readonly WorkNavItem[] = [
  { id: 'mobi', label: 'Mobi', href: '/work/mobi', brandColor: 'var(--color-brand-mobi)' },
  {
    id: 'valdera',
    label: 'Valdera',
    href: '/work/valdera',
    brandColor: 'var(--color-brand-valdera)',
  },
  {
    id: 'client-work',
    label: 'Client Work',
    href: '/work/client-work',
    brandColor: 'var(--color-brand-client-work)',
  },
];

export const sectionNav: readonly SectionNavItem[] = [
  { id: 'education', label: 'Education', href: '/education' },
  { id: 'projects', label: 'Projects', href: '/projects' },
  { id: 'about', label: 'About', href: '/about' },
];
