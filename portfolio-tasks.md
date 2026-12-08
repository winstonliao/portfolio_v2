# Portfolio Site: Build Task List

**Stack:** React + TypeScript · CSS Modules · Astro (static output) · GitHub Pages
**Source:** Figma file "Portfolio", Page 1. It has four sections: **Hero**, **Work**, **About** and **Menu Overlay**, plus an **Assets** section.
**Breakpoints in the design:** Desktop 1728px (MacBook Pro 16"), Tablet 1024px (iPad Pro 12.9"), Mobile 402px (iPhone 17).

---

## Design summary

**Single-page site.** All content lives on one page, in this order: Hero, Mobi, Valdera, Client Work, Education, Projects, About. The behavior is the same at every breakpoint:

- **Scrolling** moves through all the sections without clicking. The nav item for the section in view becomes active; on the hero no item is active.
- **Clicking a nav item** fades and blurs the content out, jumps to that section while it's invisible, then fades it back in more slowly as it comes into focus. With reduced motion turned on, it jumps without the fade.
- **The URL hash** follows the active section (`#mobi`, `#about`), so a link can open the page at a section.

| Part | Desktop | Tablet / Mobile |
|---|---|---|
| **Frame** | Header and sidebar nav stay in place on the left; the content column scrolls | Header stays at the top. The nav strip sits at the bottom of the hero screen, then sticks under the header once you scroll past the hero |
| **Hero** | "Full\* Stack Engineer", "Zero to Product", three "X → Y" rows, large faded yellow asterisk | Same, centered in the first screen above the strip |
| **Work sections** (Mobi, Valdera, Client Work) | Tilted project screenshot, date range, title, italic role, tech tags, external link, optional callout, description | Same, stacked |
| **Education, Projects** | "Under construction" placeholder | Same |
| **About** | Portrait, big yellow asterisk behind it, "*Hey!* I'm **Winston Liao**" with the name in yellow, bio, Resume link | Same, stacked |
| **Menu overlay** | n/a | Full-screen white overlay, blurred page behind, close (×) button, vertical nav list. Picking an item closes it and runs the fade-and-jump |

The Figma file shows these as separate screens (Hero, Work, About, Menu Overlay); on the site they're sections of one page.

**Recurring motifs:** a yellow asterisk (inline accent and large decorative shape), italic emphasis words, Inter Medium, gray for inactive items and black for active ones, square brand-icon tiles.

**Note:** the Figma file defines **no variables or styles**, so every token was read off the layers by hand (task 1.2).

---

## 0. Project setup and deployment

- [x] **0.1 Scaffold Astro project**
  - [x] `npm create astro@latest` (empty template, strict TypeScript)
  - [x] Add React integration: `npx astro add react`
  - [x] Set `tsconfig` path aliases (`@components/*`, `@styles/*`, `@content/*`)
  - [x] Add ESLint (with `eslint-plugin-astro`, `jsx-a11y`) and Prettier (with `prettier-plugin-astro`)
  - [x] Add a `typed-css-modules` or `typescript-plugin-css-modules` setup so `*.module.css` imports are typed
- [x] **0.2 Folder structure**
  - [x] `src/components/<Component>/{Component.tsx, Component.module.css, index.ts}`
  - [x] `src/layouts/`, `src/pages/`, `src/content/`, `src/styles/`, `src/assets/`
- [x] **0.3 GitHub Pages deployment**
  - [x] Set `site` and `base` in `astro.config.mjs` (`base` is only needed if the repo isn't `<user>.github.io`)
  - [x] Add `.github/workflows/deploy.yml` using `withastro/action` + `actions/deploy-pages`
  - [x] Enable Pages → "GitHub Actions" source in the repo settings
  - [x] Make sure all internal links and asset URLs go through `import.meta.env.BASE_URL` (or a `withBase()` helper)
  - [ ] Optional: add a custom domain with a `public/CNAME` file
- [x] **0.4 CI checks**: run `astro check`, lint and build on every PR

## 1. Foundations (design tokens and global styles)

- [x] **1.1 Fonts**
  - [x] Confirmed in Figma: Inter Medium (500) and Inter Medium Italic only
  - [x] Self-hosted with Astro's built-in fonts (`fonts` in `astro.config.mjs`, Fontsource provider); files are downloaded at build time and served from the site
  - [x] Both faces preloaded with `<Font cssVariable="--font-inter" preload />`, with metric-matched fallbacks
- [x] **1.2 Extract tokens from Figma** into `src/styles/tokens.css`
  - [x] Colors: text, muted text (black at 50%), accent `#FFC400`, faded accent (25%), chip background and text, brand tiles (Mobi, Valdera, Client Work), inactive tile treatment (luminosity blend, 50% opacity)
  - [x] Raw type scale plus semantic sizes per breakpoint (`--text-display`, `--text-nav`, `--text-body`, ...)
  - [x] Spacing scale (4 to 180px, in rem), layout widths, radii, icon sizes, motion, z-index
  - [x] Breakpoints: mobile ≤767px, tablet 768–1279px, desktop ≥1280px; documented in `tokens.css` and exported from `src/config/breakpoints.ts`
- [x] **1.3 Global CSS** (`src/styles/global.css`): reset, base typography, `:focus-visible` ring, reduced motion, `.visually-hidden`
- [x] **1.4 Fluid type**: decided on fixed sizes per breakpoint so each matches its Figma frame
- [x] **1.5 Export assets from Figma** into `src/assets/`
  - [x] Logo, menu, close, external-link, return and arrow icons (single color, use `currentColor`)
  - [x] Brand icons: Mobi, Valdera, Client Work
  - [x] Tech icons: React, Next.js
  - [x] The asterisk is the Inter Medium Italic `*` character in Figma, not a vector, so no SVG is needed
  - [x] Mobi preview and portrait images, served through `astro:assets`
- [x] **1.6 Styleguide page** (`/styleguide`, noindex): shows every token, icon and image for checking against Figma

## 2. Layouts

- [x] **2.1 `BaseLayout.astro`**
  - [x] `<html lang>`, charset, viewport, title and description props, `noindex` option
  - [x] Open Graph and Twitter meta, canonical URL (includes the GitHub Pages base path), SVG favicon from the logo mark (switches to white in dark mode)
  - [x] Imports global CSS and the Inter font, with a `head` slot for page extras
- [x] **2.2 `SiteLayout.astro`** (the single-page frame)
  - [x] Desktop: header and sidebar in a sticky left rail (header at 77, 73; sidebar at 174, 200); content column scrolls on the right (720px, sections land at y 200)
  - [x] Tablet/mobile: sticky header with a white background; the strip comes after the hero and sticks under the header (y 204 tablet, 108 mobile)
  - [x] Hero fills the first screen so the strip starts at the bottom (desktop: the next section starts below the fold)
  - [x] A hero taller than the first screen (short windows, landscape phones) gets a section gap of space below it (200 / 128 / 96px) before the next section or the strip. A script in `Hero.astro` marks it `data-overflowing`, so the layout is unchanged while it fits
  - [x] Sections get `scroll-margin-top` so a jump lands them below the sticky header and strip (y 296 tablet, 161 mobile, as in Figma)
  - [x] The last section is at least one screen tall, so every section can be jumped to the top
  - [x] Skip-to-content link
  - [x] Nav items live in `src/config/nav.ts`
  - Note: the header and navs are stand-ins until Task 3 replaces them. The strip uses one size for now; the larger hero size is part of 3.6.
- [x] **2.3 Section navigation script** (`src/scripts/sectionNav.ts`, plain TypeScript, no framework)
  - [x] Scroll tracking: the section whose top passes a line 30% of the way down the area below the sticky header is active; at the bottom of the page the last section is active
  - [x] Sets `aria-current="true"` on every nav link for the active section (sidebar, strip and overlay at once)
  - [x] Updates the URL hash with `history.replaceState` (no history entry per scroll); the hero clears it
  - [x] Click on a nav link: fade and blur the content out (250ms), jump to the section, fade it in and bring it into focus (600ms, `--duration-reveal`); no fade with reduced motion; focus moves to the section for keyboard and screen reader users
  - [x] Fires `sectionchange` (active section changed) and `sectionnavigate` (a jump is starting) events for components such as NavStrip and MenuOverlay
  - [x] Opening the page with a hash (`#about`) lands on that section with the right item active

## 3. Shared components

All in `src/components/`, styled with CSS modules (`*.module.css`). Static parts are Astro components; the menu is the only React island.

- [x] **3.1 `Logo`**: the "V/" mark, 64×38 (desktop, tablet) and 47×28 (mobile); `size` prop (`lg`, `sm`, `responsive`). Decorative; the header link around it carries the name
- [x] **3.2 `SiteHeader`**
  - [x] Logo, 64px rule and "Winston Liao" in one link to the top of the page
  - [x] Tablet and mobile: menu button on the right edge; hidden on desktop
  - [x] Mobile: the rule is hidden and the name is visually hidden (still read by screen readers)
  - [x] `<header>` landmark
- [x] **3.3 `NavIcon`** (brand tile)
  - [x] Square tile with a centered icon; size comes from the parent (`--nav-tile`: 64 / 48 / 36 / 24px)
  - [x] Inactive: grayscale at 50% opacity. Active: full brand color. Follows the link's `aria-current`, or the `active` prop
  - Note: Figma uses a luminosity blend for inactive tiles; `grayscale()` looks the same on the white page and can animate (token `--tile-inactive-filter`)
- [x] **3.4 `NavItem`**
  - [x] Props: `item` (from `src/config/nav.ts`). The tile shows for work items. Size comes from the parent through `--nav-*` custom properties instead of a size prop, since the strip changes size as the page scrolls
  - [x] States: default (50% black), hover (75% black, new token `--color-text-hover`; Figma has no hover state), active (black, colored tile)
  - [x] Active text-only items (Education, Projects, About) get the yellow asterisk; work items get their colored tile instead (Figma shows "Mobi" active with no asterisk)
  - [x] Color and tile changes animate (250ms)
- [x] **3.5 `SiteNav`** (vertical)
  - [x] Work group and sections group: 8px between items, 80px between groups
  - [x] `variant="sidebar"` (desktop; sized to its column so "Client Work" is never cut off: about 70.5px at 1728, smaller on narrower desktop windows; and to the window height, so the header and sidebar always fit and never become a scroll area that takes the wheel from the page: about 60px at 800px tall, 46px at 700, down to 24px) and `variant="overlay"` (menu: the same size on tablet; 36px labels and tiles with 36px between groups on mobile)
  - [x] `<nav>` landmark, labeled "Main" (sidebar) or "Menu" (overlay)
- [x] **3.6 `NavStrip`** (horizontal, tablet/mobile)
  - [x] One row with both groups, scrolling sideways with a hidden scrollbar. No scroll snap: it would fight the script that aligns the active item
  - [x] The strip spans the full width; its first item starts in line with the content (start padding that scrolls away), so the item before the active one stays visible on the left
  - [x] When the active section changes, scroll the strip so the active item is in line with the content (`src/scripts/navStrip.ts`). It moves only on a change, not while the page scrolls; the hero returns it to the start. Space after the last item lets About reach the edge too
  - [x] ↩ button at the end of the strip, after About, shown whenever the strip isn't at its start; it smooth-scrolls the strip back (instant with reduced motion)
  - [x] The ↩ button is labeled "Scroll navigation to start"
  - [x] Large size at the bottom of the hero, small size once it sticks under the header. The large size is drawn by scaling the list 2× (Figma's large size is about twice the small one), so the strip's layout height never changes and the page doesn't jump. The scale follows the scroll position: it shrinks evenly over the last third of the viewport height before the strip sticks (`SHRINK_SHARE`; `--strip-scale`, set by `navStrip.ts`), so the large list, which grows upward, never reaches past the header
  - [x] Links stay normal `<a>` elements in the tab order
- [x] **3.7 `MenuButton`** (in `Menu.tsx`, React island hydrated only below the desktop breakpoint with `client:media`)
  - [x] Hamburger button, 64px on tablet and 36px on mobile; the overlay's × button sits in the same spot
  - [x] `aria-expanded`, `aria-controls` and the label "Open menu"; the × is labeled "Close menu"
- [x] **3.8 `MenuOverlay`** (in `Menu.tsx`)
  - [x] Full-screen white panel (80% opacity) with a 24px backdrop blur over the page. Figma's exact overlay values couldn't be read (Figma's MCP rate limit was reached), so these are estimates to check
  - [x] Shows `SiteNav` (`overlay` variant) at (128, 256) on tablet and (36, 128) on mobile, as in Figma
  - [x] Native `<dialog>` with `showModal()`: focus trap, Esc to close, inert page behind
  - [x] Page scroll locked while open; focus goes back to the menu button on close
  - [x] Picking an item closes the overlay, then runs the fade-and-jump to that section
  - [x] Fades and blurs in and out (`@starting-style`; browsers without it open without the animation); reduced motion turns the animation off
  - [x] Only reachable below the desktop breakpoint; it closes if the window grows to desktop
- [x] **3.9 `Asterisk`**
  - [x] `variant="inline"`: yellow "*" at the surrounding text size (the "About*" nav item uses the same style through CSS)
  - [x] `variant="decorative"`: faded-yellow Inter Medium Italic "*" at 256 / 512 / 1024px (`size` sm / md / lg), positioned by the parent with `class` or `style`; `aria-hidden`, no pointer events, behind the content
- [x] **3.10 `ExternalLink`**
  - [x] Box-arrow icon plus underlined label; `iconPosition` `end` ("mobi.ai ↗") or `start` (Resume)
  - [x] Opens in a new tab (`rel="noopener noreferrer"`) and says so in hidden text
  - [x] Hover: the underline fades out
- [x] **3.11 `Tag` / `TagList`**
  - [x] Pill chip with a label and an optional React or Next.js icon
  - [x] `TagList` is a wrapping `<ul>` with an optional accessible name
- [x] **3.12 `Section`**: `<section id data-section aria-labelledby>`; `title` renders the h2, or `labelledby` points at a heading in the slot. Spacing and landing positions stay in SiteLayout

## 4. Hero section

Built as `Hero.astro` with the parts below, all in `src/components/` with CSS modules. Positions inside the hero match the Figma frames to the pixel at all three breakpoints.

- [x] **4.1 `HeroHeading`**
  - [x] "*Full*\* Stack Engineer": the "Full\*" line in italic with the yellow asterisk at full size (as in Figma, not superscript), on three lines
  - [x] The page's one `<h1>`; each line is a block, no `<br>`; screen readers read "Full Stack Engineer"
  - [x] 128px on desktop and tablet (Figma's 400px box: 8px above and below the lines), 64px with 72px lines on mobile
- [x] **4.2 `Tagline`**: italic "Zero to Product", 48px (32px on mobile), dark gray (`--color-text-dark-gray`, #555)
- [x] **4.3 `TransitionRow`** and **`TransitionList`**
  - [x] Row: `from` label, arrow filling the space, `to` label at the right edge; 36px gaps (24px on mobile)
  - [x] Arrow: a 1.75px CSS line with a fixed-size SVG arrowhead (sharp corners, the same stroke), so it stretches without distorting
  - [x] Data: Design → Engineering, Backend → Frontend, Hardware → Software (in `Hero.astro`)
  - [x] A list; the arrow is `aria-hidden` and hidden text makes each row read "Design to Engineering"
  - [x] The arrows draw in one after another, once all three rows are fully on screen (on load if they fit the first screen, otherwise when scrolled into view); instant with reduced motion. Without JS they draw in on load (an inline script marks `<html data-js>` before the page renders, so they're only held back when a script will start them)
- [x] **4.4 Hero composition**
  - [x] Decorative asterisk (512px; 256px on mobile) behind the rows, overlapping their left edge as in Figma; clipped at the screen edge on mobile without horizontal scrolling (`overflow-x: clip` on the page)
  - [x] Tablet/mobile: centered in the first screen above `NavStrip`. It lines up with the content column (x 145 on tablet) instead of Figma's centered 684px column (x 170), so it starts in line with the strip
  - [x] Checked at 1728, 1024 and 402 against the Figma frames

## 5. Work sections (Mobi, Valdera, Client Work)

Positions match the Figma frames at desktop, tablet and mobile (within 1px).

- [x] **5.1 Content collection** `src/content/work/` (config in `src/content.config.ts`)
  - [x] Schema: `dates` ({ start, end? }, "Present" without an end), `title`, `role`, `link` ({ label, url }), `callout` (optional lead-in), `tags[]` ({ label, icon? }), `preview` ({ image, alt }); the Markdown body is the description. Company name, order, icon and brand color come from `src/config/nav.ts` (the file name is the nav id), so they aren't repeated in the entries
  - [x] Entries: `mobi.md` (from the design; the description is still Figma's lorem ipsum), `valdera.md` and `client-work.md` (placeholders: "Title to come", no preview)
  - [x] The page renders one `WorkSection` per work nav item; a missing entry fails the build
- [x] **5.2 `ProjectPreview`**: a flat screenshot, tilted and shadowed in CSS to approximate the Figma mockup
  - [x] Source image: `src/assets/images/mobi-screen.png` (3200×1800, flat). The baked `mobi-preview.png` is removed
  - [x] Tilt: `perspective(386cqi) rotateX(15.74deg) rotateY(-18.66deg) rotateZ(6.28deg)`, fitted to the four corners of the screen in Figma's mockup (within about 2px at 720px wide). Values are `--preview-*` custom properties, so a project can adjust them. A `matrix3d()` can't scale with the frame (it only takes plain numbers), and an exact fit with a skew needed extreme angles, so the rotations-only fit is used
  - [x] Depth: two layered `drop-shadow()` filters on the image, offsets turned back by its rotateZ so the shadow falls straight down the page (a parent's filter is skipped by WebKit/iOS); 9px corner radius at 720px wide
  - [x] Frame: 720×445 (330×189 on mobile); every length is relative to the frame's width (`cqi`), so the tilt holds at any width. Nothing clips inside the frame; the page clips at the viewport edge
  - [x] `astro:assets` `<Image>` with `widths` 720 to 2160 and `sizes`, lazy-loaded; the alt text describes the screen
  - [x] Hover: the tilt eases to 35% of its angles (`--preview-tilt-hover`) over 600ms (`--duration-tilt`), and back when the pointer leaves. On touch screens (no hover) it eases the same way once the preview's top scrolls up past 65% of the viewport, and back when scrolled back below it. Off with reduced motion
  - [x] Compared against the Figma mockup by overlaying it at 50% opacity: the screen's edges line up
- [x] **5.3 `WorkMeta`**: date range (`<time>`, en dash), `<h2>` title, italic role, `TagList` ("Technologies"), `ExternalLink` (icon after the label at every size). The h2 also says the company to screen readers ("Mobi: Staff Software Engineer")
- [x] **5.4 `WorkDescription`** (now `Prose`, shared with About): rendered Markdown with prose styles. Mobile body text is 14px (`--text-body`); Figma uses 12px here, which is small to read, so check this choice
- [x] **5.5 `WorkSection` composition**: Preview → Meta (tags sit between the role and the link, 18px apart like the other lines) → Callout → Description; 48px between groups, 24px between callout and description (16px on mobile). The callout (`callout` in the entry, optional) is 22px text (16px on mobile) beside a 2px rule, 24px in from it (16px on mobile), with 6px of padding above and below. Tags are 48px pills with 24px labels (36px and 16px on mobile), as in Figma

## 6. About section

Positions match the Figma frames at desktop, tablet and mobile (within 1px), below the 96px (64px on mobile) space every content section now has at its top.

- [x] **6.1 `Portrait`**: 4:3 rounded-corner photo, 480×360 (240×180 on mobile), `<Image>` with `widths` 240 to 960 and `sizes`, lazy-loaded. The image and its alt text are in the content file
- [x] **6.2 `Greeting`**: `<h2>` "*Hey!* I’m Winston Liao", with "Hey!" in italic and the name in `--color-accent`; 48px (28px on mobile). It names the section
- [x] **6.3 Bio**: the Markdown body of `src/content/about/about.md` (an `about` collection with `name`, `portrait` and `resume`), shown with `Prose`, the body-copy component shared with the work sections (renamed from `WorkDescription`). The bio is still Figma's lorem ipsum
- [x] **6.4 Resume link**: `ExternalLink` (icon after the label; 24px icon and 18px label on mobile), opening in a new tab, to the PDF named in `about.md` (`resume: WinstonLiaoResume.pdf`, in `src/assets/docs/`). The build copies it to `/_astro/` with a content hash in the name and the site base in the link, so a new version replaces the old one without caching problems. To update it, replace the file (or add a new one and change the name in `about.md`)
- [x] **6.5 Composition**: portrait → greeting + bio (12px apart) → resume link, 48px between groups. The 1024px decorative asterisk (512px on mobile) sits behind the portrait's lower right and the greeting, as in Figma
- [x] The space above section content moved from `WorkSection` to `SiteLayout`, so About (and the placeholder sections) get it too; otherwise the fade under the tablet/mobile strip would cover the top of the portrait

## 7. Placeholder sections and open items

- [x] **7.1 `UnderConstruction` component** (Projects, and Client Work for now): a muted "Under construction" line with the inline yellow `Asterisk`, at the work-role size (24px, 16px on mobile). Not in Figma
- [x] **7.2 Education section** (`EducationSection`): built from Figma's desktop frame. The content is in an `education` collection (`src/content/education/`), one Markdown file per item in `order`:
  - A `school` item is the heading: logo and name at 36px, with the logo at 1.5 times the name's size (54px). It's the section's h2
  - `degree` items reuse `WorkMeta` (date 32px, title 48px as an h3, italic focus 24px) with the description below
  - `internship` items show "Amazon | Summer 2019" at 36px, with the period in the muted gray and a 2px rule between them, then an italic 16px role and, if given, a link to the company's site (`link`, at body size with a 24px icon). If the line doesn't fit at full size (on phones under about 400px wide), "Summer 2019" moves to its own line at 18px (24px on larger screens), still above body size, 8px below the company on mobile, and the rule is hidden. A small script checks the fit as the width changes; without JS the line just wraps at full size
  - Spacing: 48px between items and 18px between lines inside an item, as in the work sections
  - Smaller screens follow the work sections: tablet matches desktop. On mobile the date, title and focus use the work sizes (24, 36 and 16px), the school name, company and period 28px, the internship role 14px and the logo 42px
  - The descriptions are still lorem ipsum. The Stanford logo was trimmed to its edges (its transparent padding removed)
- [x] **7.3 Projects section**: section heading + `UnderConstruction`
- [ ] **7.4 Valdera and Client Work**: Valdera has its copy and screenshot. Client Work still needs copy (dates, title, role, link, tags, description) and a screenshot in `src/content/work/client-work.md`; until then it's marked `underConstruction: true`, which shows its heading and the "Under construction" note, like Projects. Remove the flag once its copy is in
- [x] **7.5 Desktop menu overlay**: none needed. The sidebar is always visible at 1280px and up; the menu button is hidden there, the overlay's React island only loads below 1280px, and an open overlay closes when the window grows to desktop
- [x] **7.6 404 page** (`src/pages/404.astro`): the logo linking home, "Page not found*", a short line and a link back to the home page, with the decorative asterisk; `noindex`. Links use `withBase`, so they work under a project-site path. Built as `dist/404.html`, which GitHub Pages serves for missing paths
- [x] **7.7 Hover and focus states, transitions** (none in Figma):
  - Hover: nav items, the header name link, and the menu, close and ↩ buttons darken from black to `--color-text-hover` (75%) or from muted gray to it; work tiles brighten; external links fade their underline. All ease over `--duration-base`
  - Focus: a 2px outline in the text color, 4px outside, on every focusable element (`:focus-visible`, keyboard only). In the nav strip it's drawn just inside the links, since the scrolling strip clips anything outside it
  - Transitions: section fade-and-jump on nav clicks, menu fade and backdrop blur, and the hero arrows' draw-in, all turned off with `prefers-reduced-motion`
  - Work previews ease toward flat on hover, or on touch screens as they scroll up the viewport (reversing on scroll back) (5.2)

## 8. Quality and launch

- [x] **8.1 Responsive QA**: checked at 1728, 1280, 1024, 768 and 375px with no sideways scrolling. Two fixes:
  - At 1280px the hero heading ran past its column. Its size now also follows the column width (`23.5cqi`)
  - At 768×1024 the hero didn't fit the first screen. Its gap shrinks to 48px on tablet screens up to 1100px tall
- [x] **8.2 Accessibility**
  - [x] Keyboard and screen reader structure: one `h1`, an `h2` naming each section, labelled landmarks, the skip link, `aria-current` on the nav, every control named, decorative SVGs hidden, alt text on images
  - [x] Contrast: small gray text (under 24px) now uses `--color-text-subtle` (black at 60%, 5.7:1 on white). This covers "Under construction" and the 404 text
  - [ ] Yellow accent contrast: the only remaining failure, deferred until a compliant color is picked
  - [x] Lighthouse accessibility: 96, with the yellow accent the only finding
- [x] **8.3 Performance** (Lighthouse, mobile): performance 99, best practices 100. LCP 2.0s, TBT 0ms, CLS 0
  - [x] JS: the site script is about 4KB, the menu island 2KB, and the React runtime 212KB, which loads only below 1280px
  - [x] Images: WebP from `<Image>`, with `widths` and `sizes`, lazy-loaded below the hero
  - [x] Fonts: two Latin-subset woff2 files, about 25KB each, preloaded
- [ ] **8.4 SEO**: score 100
  - [x] Title, description, canonical URL and Open Graph and Twitter tags (in `BaseLayout`)
  - [x] `@astrojs/sitemap`, linked from the `<head>`. It leaves out the 404 page and the `noindex` styleguide, so it lists only the home page
  - [x] `robots.txt` (`src/pages/robots.txt.ts`), pointing at the sitemap. Crawlers only read it at a domain's root, so it does nothing on a GitHub Pages project site; it will work on a custom domain
  - [ ] OG image: none yet. Pages fall back to a `summary` card with no picture; `BaseLayout` already takes an `image` once one is made (1200×630)
- [ ] **8.5 Tests (optional)**: not started. Vitest for the section navigation logic; a Playwright smoke test for scroll tracking, fade-and-jump and the menu at mobile width
- [x] **8.6 Launch**: deployed through the Actions workflow. The live URL, base paths, icons and 404 page work. The resume link works once this change is deployed (6.4)

---

### Suggested build order
1. Setup and deploy pipeline (0), so you deploy a "hello world" on day one
2. Tokens, fonts and assets (1)
3. Single-page frame and section navigation script (2.2, 2.3)
4. Logo, SiteHeader, NavIcon, NavItem, SiteNav, Section (3.1–3.5, 3.12): the desktop shell
5. Hero (4)
6. Work section and content collection (5)
7. About (6)
8. Tablet/mobile: NavStrip, MenuButton, MenuOverlay (3.6–3.8)
9. Placeholder sections and remaining items (7), then QA and launch (8)
