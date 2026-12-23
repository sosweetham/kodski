# kodski

Source of [kodski.com](https://kodski.com): SvelteKit 2 + Svelte 5, Tailwind 4 + shadcn-svelte, Threlte 8, mdsvex posts.

## Developing

Uses [pnpm](https://pnpm.io) (pinned in `package.json` → `packageManager`; `corepack enable` picks it up).

```bash
pnpm install
pnpm dev          # vite dev server
pnpm check        # svelte-check
pnpm build        # production build
pnpm preview      # preview the build
```

Posts live in `src/posts/*.svx`. Theme palettes are in `src/lib/themes.css`, their names in `src/lib/config.ts`.

## Deploying

**Vercel**: import the repo, set **Root Directory** to `app`. Vercel sets `VERCEL`, which selects `@sveltejs/adapter-vercel` (Node 24 runtime) in `svelte.config.js`, and installs with pnpm from `pnpm-lock.yaml`.

**Docker / Node**: `NOT_VERCEL=1 pnpm build` produces a Node server in `build/`, served by `index.js` on `APP_PORT` (see `prod.docker-compose.yml`).
