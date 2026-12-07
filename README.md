# Winston Liao: Portfolio

Personal portfolio built with Astro, React, TypeScript and CSS Modules, deployed to GitHub Pages.

## Requirements

Node 24 (see `.nvmrc`). With [fnm](https://github.com/Schniz/fnm), run `fnm use` in this folder.

## Scripts

| Command            | What it does                                      |
| :----------------- | :------------------------------------------------ |
| `npm run dev`      | Start the dev server at `localhost:4321`          |
| `npm run build`    | Build the static site into `./dist/`              |
| `npm run preview`  | Serve the built site locally                      |
| `npm run check`    | Type-check `.astro`, `.ts` and `.tsx` files       |
| `npm run lint`     | Lint with ESLint (`lint:fix` to auto-fix)         |
| `npm run format`   | Format with Prettier (`format:check` to verify)   |
| `npm run validate` | Format check, lint, type check and build (CI set) |

## Project structure

```
src/
  assets/       images and SVGs processed by astro:assets
  components/   <Component>/{Component.tsx, Component.module.css, index.ts}
  config/       typed site config (e.g. navigation)
  content/      content collections (work entries)
  layouts/      page layouts
  pages/        routes
  styles/       tokens and global CSS
  utils/        helpers such as withBase()
public/         files served as-is (favicon, resume.pdf)
```

Path aliases: `@components/*`, `@layouts/*`, `@styles/*`, `@content/*`, `@assets/*`, `@config/*`, `@utils/*`.

## Links and base path

On GitHub Pages a project repo is served from `/<repo-name>/`. The deploy workflow sets
`SITE` and `BASE_PATH` automatically, so **always build internal links and `public/` URLs
with `withBase()`** from `@utils/withBase` (or `import.meta.env.BASE_URL`) instead of
hard-coding a leading `/`.

## Deployment

- `.github/workflows/deploy.yml` builds and deploys on every push to `main`.
- `.github/workflows/ci.yml` runs `format:check`, `lint`, `check` and `build` on pull requests
  and other branches.
- One-time setup: in the GitHub repo, go to **Settings → Pages → Build and deployment** and set
  **Source** to **GitHub Actions**.
- Custom domain (optional): add `public/CNAME` containing the domain and configure DNS.
