/**
 * Breakpoints for use in TypeScript (e.g. matchMedia in React islands).
 * Keep in sync with the media queries documented in src/styles/tokens.css.
 */
export const breakpoints = {
  /** Mobile is everything below this width */
  tablet: 768,
  /** Desktop layout (sidebar navigation) starts at this width */
  desktop: 1280,
} as const;

export const media = {
  mobile: `(max-width: ${breakpoints.tablet - 1}px)`,
  tablet: `(min-width: ${breakpoints.tablet}px) and (max-width: ${breakpoints.desktop - 1}px)`,
  desktop: `(min-width: ${breakpoints.desktop}px)`,
} as const;
