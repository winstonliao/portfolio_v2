# Portfolio Site: Build Task List

**Stack:** React + TypeScript · CSS Modules · Astro (static output) · GitHub Pages
**Source:** Figma file "Portfolio", Page 1. It has four sections: **Hero**, **Work**, **About** and **Menu Overlay**, plus an **Assets** section.
**Breakpoints in the design:** Desktop 1728px (MacBook Pro 16"), Tablet 1024px (iPad Pro 12.9"), Mobile 402px (iPhone 17).

---

## Design summary (what the Figma contains)

| Screen | Desktop | Tablet / Mobile |
|---|---|---|
| **Hero** (`/`) | Header (logo, rule, name). Left sidebar nav. Right column: "Full\* Stack Engineer", "Zero to Product", three "X → Y" rows, large faded yellow asterisk | Header with hamburger. Hero centered. Nav becomes a horizontal strip pinned near the bottom and overflowing the screen |
| **Work** (e.g. `/work/mobi`) | Sidebar with the active item (black text, colored icon). Right column: tilted project screenshot, date range, title, italic role, external link, tech tags, description | Horizontal nav strip at the top, then the same detail stacked |
| **About** (`/about`) | Sidebar with "About\*" active. Right: portrait, big yellow asterisk behind it, "*Hey!* I'm **Winston Liao**" with the name in yellow, bio, Resume link | Nav strip scrolled to the active "About\*", with a ↩ icon (probably "scroll back to start"), then stacked content |
| **Menu overlay** | n/a | Full-screen white overlay, blurred page behind, close (×) button, vertical nav list like the desktop sidebar |

**Recurring motifs:** a yellow asterisk (inline accent and large decorative shape), italic emphasis words, Inter-style sans serif, gray for inactive items and black for active ones, square brand-icon tiles.

**Note:** the Figma file defines **no variables or styles** (`get_variable_defs` returned nothing), so every token has to be read off the layers by hand (task 1.2).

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
  - [x] `<html lang>`, charset, viewport, title (`<page> · Winston Liao`) and description props, `noindex` option
  - [x] Open Graph and Twitter meta, canonical URL (includes the GitHub Pages base path), SVG favicon from the logo mark (switches to white in dark mode)
  - [x] Imports global CSS and the Inter font, with a `head` slot for page extras
- [x] **2.2 `SiteLayout.astro`** (wraps every page)
  - [x] Desktop: sidebar (480px) and content (720px) under the header; matches the 1728px frame exactly and narrows fluidly down to 1280px
  - [x] Tablet/mobile: one centered column; the nav strip sits under the header and bleeds off the right edge, or (`stripPosition="bottom"`) pins to the bottom with the hero content centered
  - [x] `active` prop highlights the current nav item with `aria-current="page"`
  - [x] Skip-to-content link
  - [x] Nav items live in `src/config/nav.ts`
  - [ ] Optional: Astro View Transitions (`<ClientRouter />`) so the sidebar persists between pages
  - Note: the header and navs in `SiteLayout` are stand-ins until Task 3 replaces them. The tablet/mobile strip will move down to the Figma position once the header has its menu button.

## 3. Shared components

- [ ] **3.1 `Logo`**
  - [ ] Inline SVG "V/" mark with an accessible name, linking to `/`
  - [ ] Size props for desktop (64×38) and mobile (47×28)
- [ ] **3.2 `SiteHeader`**
  - [ ] Layout: Logo, short horizontal rule (64px), "Winston Liao"
  - [ ] Tablet: also a `MenuButton` on the right edge
  - [ ] Mobile: Logo and `MenuButton` only (the rule and name are hidden)
  - [ ] Uses the `<header>` landmark
- [ ] **3.3 `NavIcon`** (brand icon tile)
  - [ ] Square tile with a centered SVG; sizes 64 / 48 / 36 / 24px
  - [ ] States: inactive (gray tile, gray glyph) and active (brand color tile, e.g. Mobi orange)
- [ ] **3.4 `NavItem`**
  - [ ] Props: `label`, `href`, `icon?`, `active`, `size: 'lg' | 'md' | 'sm'`
  - [ ] States: default (gray), hover and focus (darker or black, define with the design), active (black, colored icon)
  - [ ] Active "About" gets a yellow superscript asterisk (`About*`); decide whether every active item gets one or only About
  - [ ] `aria-current="page"` when active
- [ ] **3.5 `SiteNav`** (vertical, desktop sidebar and menu overlay)
  - [ ] Two groups: **Work** (Mobi, Valdera, Client Work, with icons) and **Sections** (Education, Projects, About, text only), with a larger gap between the groups
  - [ ] Nav data lives in one typed config (`src/config/nav.ts`) shared by `SiteNav`, `NavStrip` and `MenuOverlay`
  - [ ] Uses the `<nav aria-label="Main">` landmark
- [ ] **3.6 `NavStrip`** (horizontal, tablet/mobile)
  - [ ] One row with both groups, overflowing horizontally (`overflow-x: auto`, hidden scrollbar, scroll snap)
  - [ ] On load, scroll the active item into view at the left edge; this needs a small React island or an inline script
  - [ ] ↩ "return" button shown next to the active item when it isn't the first; clicking it smooth-scrolls the strip back to the start (`scrollTo({ left: 0 })`, instant when `prefers-reduced-motion` is set)
  - [ ] Give the ↩ button an `aria-label` such as "Scroll navigation to start"
  - [ ] Hero variant: large size, pinned near the bottom of the viewport; Work/About variant: small size, under the header
  - [ ] Keep it keyboard reachable; the links stay normal `<a>` elements
- [ ] **3.7 `MenuButton`** (React island)
  - [ ] Hamburger icon that becomes a close (×) icon; 64px on tablet, 36px on mobile
  - [ ] `aria-expanded`, `aria-controls`, and a label that says what it does ("Open menu" / "Close menu")
- [ ] **3.8 `MenuOverlay`** (React island, `client:load` or `client:idle`)
  - [ ] Full-screen white panel with a `backdrop-filter: blur()` layer over the page
  - [ ] Shows `SiteNav` at the large size on tablet and the medium size on mobile, with the close button top-right
  - [ ] Built on the native `<dialog>` element (`showModal()`) for the focus trap, Esc to close, and inert background
  - [ ] Lock body scroll while open and return focus to `MenuButton` on close
  - [ ] Close when a link is clicked
  - [ ] Open/close animation (fade and blur) that respects `prefers-reduced-motion`
  - [ ] Only rendered or reachable below the desktop breakpoint
- [ ] **3.9 `Asterisk`**
  - [ ] `variant="inline"`: small yellow superscript glyph after a word ("Full\*", "About\*")
  - [ ] `variant="decorative"`: large faded-yellow `*` glyph (Inter Medium Italic, 256/512/1024px) placed behind content (Hero rows, About portrait); `aria-hidden`, `pointer-events: none`
  - [ ] Props for size and position; z-index set so it sits behind the text
- [ ] **3.10 `TextLink` / `ExternalLink`**
  - [ ] Icon (↗ box arrow) plus underlined label, used for "mobi.ai" and "Resume"
  - [ ] External links get `target="_blank" rel="noopener noreferrer"` and hidden text saying they open in a new tab
  - [ ] Hover and focus states
- [ ] **3.11 `Tag` / `TagList`**
  - [ ] Pill chip: label plus optional tech icon (React, Next.js)
  - [ ] `TagList` wraps with consistent gaps; rendered as `<ul>`

## 4. Hero page (`src/pages/index.astro`)

- [ ] **4.1 `HeroHeading`**
  - [ ] "*Full*\* Stack Engineer": "Full" in italic with the inline yellow asterisk, on three lines
  - [ ] One `<h1>`; line breaks controlled by layout, not `<br>` if possible
  - [ ] Responsive sizes (about 120px desktop and tablet, about 40px mobile)
- [ ] **4.2 `Tagline`**: italic "Zero to Product"
- [ ] **4.3 `TransitionRow`** and **`TransitionList`**
  - [ ] Row: `from` label, arrow line that fills the remaining space, `to` label, right-aligned
  - [ ] Arrow as a CSS line with an SVG arrowhead, or a stretchable SVG
  - [ ] Data: Design → Engineering, Backend → Frontend, Hardware → Software
  - [ ] Semantics: a list, with the arrow `aria-hidden` and readable text such as "Design to Engineering"
  - [ ] Optional: animate the arrow drawing in on load (reduced-motion safe)
- [ ] **4.4 Hero composition**
  - [ ] Decorative asterisk behind the rows (overlaps the left edge on desktop and mobile)
  - [ ] Tablet/mobile: hero centered, `NavStrip` at the bottom
  - [ ] Check the hero at each breakpoint against the Figma frames

## 5. Work detail pages (`src/pages/work/[slug].astro`)

- [ ] **5.1 Content collection** `src/content/work/`
  - [ ] Zod schema: `slug`, `company`, `icon`, `brandColor`, `dateRange` (start and end years), `title`, `role`, `link` ({ label, url }), `tags[]`, `preview` image, `body` (markdown description)
  - [ ] Entries: `mobi.md` (from the design), `valdera.md`, `client-work.md` (placeholders until there's copy)
  - [ ] `getStaticPaths()` builds one page per entry
- [ ] **5.2 `ProjectPreview`**
  - [ ] The tilt and shadow are baked into the exported image, which has transparent padding; crop or offset it to match the Figma frame
  - [ ] `astro:assets` `<Image>` with `widths`/`sizes` and meaningful alt text
  - [ ] Mobile: crops or scales into a 330×189 frame (the Figma uses an oversized image clipped by its frame)
- [ ] **5.3 `WorkMeta`**: date range, `<h1>` title ("Staff Software Engineer"), italic role ("Frontend Engineering Team Lead"), `ExternalLink`
- [ ] **5.4 `WorkDescription`**: rendered markdown body with tokenized prose styles
- [ ] **5.5 Composition**: Preview → Meta → TagList → Description, vertical stack about 720px max width; check against the desktop, tablet and mobile frames
- [ ] **5.6 Active state**: the sidebar or strip highlights the matching work item with its brand-colored icon

## 6. About page (`src/pages/about.astro`)

- [ ] **6.1 `Portrait`**: rounded-corner photo (480×360 desktop, 240×180 mobile) using `<Image>` with alt text
- [ ] **6.2 `Greeting`**: `<h1>` "*Hey!* I'm <span>Winston Liao</span>", with "Hey!" in italic and the name in accent yellow. Use the `--color-accent` token so the color can be changed later in one place
- [ ] **6.3 `Bio`**: paragraph(s) from a content file
- [ ] **6.4 Resume link**: `ExternalLink` to `/resume.pdf` in `public/`
- [ ] **6.5 Composition**: large decorative `Asterisk` top-right behind the portrait and greeting; "About\*" active in the nav

## 7. Placeholder pages and open items

- [ ] **7.1 `UnderConstruction` component**
  - [ ] Shows the message "Under construction" in the content column, styled with the existing type tokens (optionally with the inline `Asterisk` accent)
  - [ ] Takes a `title` prop so each page gets its own `<h1>` and `<title>`
- [ ] **7.2 Education page** (`src/pages/education.astro`): `SiteLayout` with "Education" active in the nav, content is `UnderConstruction`
- [ ] **7.3 Projects page** (`src/pages/projects.astro`): `SiteLayout` with "Projects" active in the nav, content is `UnderConstruction`
- [ ] **7.4 Valdera and Client Work**: assume they reuse the Work template; get copy and screenshots
- [ ] **7.5 Desktop menu overlay**: none in the design (the sidebar is always visible on desktop); confirm none is needed
- [ ] **7.6 404 page** (`src/pages/404.astro`): GitHub Pages serves it automatically
- [ ] **7.7 Hover and focus states, transitions**: the design shows only static states; define them

## 8. Quality and launch

- [ ] **8.1 Responsive QA**: compare each page at 1728 / 1024 / 402px with Figma, and check the in-between widths (1280, 768, 375)
- [ ] **8.2 Accessibility**
  - [ ] Keyboard pass: sidebar, strip, menu overlay, links
  - [ ] Screen reader pass: landmarks, headings, `aria-current`, decorative SVGs hidden
  - [ ] Color contrast audit: gray inactive nav text (the yellow accent is deferred until you pick a compliant color)
  - [ ] axe or Lighthouse a11y pass (expect the yellow accent contrast warning until the color is replaced)
- [ ] **8.3 Performance**
  - [ ] Ship almost no JS: only `MenuButton`/`MenuOverlay` and the `NavStrip` scroll logic are islands
  - [ ] Optimized responsive images (AVIF/WebP), font subsetting
  - [ ] Lighthouse performance ≥ 95 on mobile
- [ ] **8.4 SEO**: per-page titles and descriptions, OG image, `@astrojs/sitemap`, `robots.txt`
- [ ] **8.5 Tests (optional)**: Vitest + Testing Library for `MenuOverlay` and `NavItem` behavior; Playwright smoke test for navigation and the menu at mobile width
- [ ] **8.6 Launch**: deploy through the Actions workflow, check the live URL, the base paths and the 404 page

---

### Suggested build order
1. Setup and deploy pipeline (0), so you deploy a "hello world" on day one
2. Tokens, fonts and assets (1)
3. Layouts, Logo, SiteHeader, NavIcon, NavItem, SiteNav (2, 3.1–3.5): the desktop shell
4. Hero (4)
5. Work template and content collection (5)
6. About (6)
7. Tablet/mobile: NavStrip, MenuButton, MenuOverlay (3.6–3.8)
8. Placeholder pages and remaining items (7), then QA and launch (8)
