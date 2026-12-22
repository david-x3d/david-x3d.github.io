# davidx3d

My portfolio site. React + Vite + Tailwind CSS, animations with [Motion](https://motion.dev).

## Run it locally

Use Node.js 22, matching [`.nvmrc`](.nvmrc) and the deployment workflow.

```bash
npm ci
npm run dev
```

Then open http://localhost:5173.

## Editing projects

All projects live in [`src/projects.js`](src/projects.js). Add, remove or reorder objects there; the filter buttons are built from the `platforms` field and star counts are fetched from GitHub automatically. The comment at the top of the file lists every field and the available animations.

- `world` sets a project's four colours. Its poster or tile and its whole page are painted with them, by day and flipped by night.
- `featured: true` puts a project up as a full-screen poster at the top; the artwork for each poster is picked in [`src/components/Posters.jsx`](src/components/Posters.jsx). Everything else becomes a tile below.
- `page.open` adds an "Open" button for projects that run in the browser.
- A `slug` must not match the name of a repo that has its own GitHub Pages site. That's why David's Tools is at `/tools`: `/davids-tools/` is the app itself.

Every project has its own page at `/<slug>`, built from its `page` object (the comment at the top of the file lists every field). Screenshots for those pages go in `public/projects/<slug>/`.

Repo count, stars, languages, the 30-day activity grid, and each project page's releases, downloads and commits come from GitHub. The deploy workflow saves them to `github.json` every 30 minutes with its own token, so they always show up; on top of that the browser asks the GitHub API directly when the snapshot is a few minutes old, until the visitor's hourly limit of 60 requests runs out.

The Discord link in the contact section is set by `discord` at the top of `src/projects.js`.

## Design

Headlines always run from edge to edge: [`FitText`](src/components/FitText.jsx) changes the font's width instead of scaling it. The morphing shapes come from [`src/lib/shapes.js`](src/lib/shapes.js). Headlines use a cut-down copy of Google Sans Flex in `src/fonts/` that only covers basic Latin letters and German umlauts, under the [Open Font License](src/fonts/OFL.txt).

## Deploy

### GitHub Pages

The site lives at https://david-x3d.github.io. Every push to `main` builds it and publishes it with the workflow in [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). In the repo settings, **Pages → Source** must be set to **GitHub Actions**.

The build copies `index.html` to `<slug>/index.html` for every project page and to `404.html` (see [`scripts/spa-pages.mjs`](scripts/spa-pages.mjs)), so links like `/nomi` work on a static host.

### Cloudflare Pages (alternative)

Connect the repo under **Workers & Pages → Create → Pages → Connect to Git**, with build command `npm run build` and output directory `dist`. The `.nvmrc` file tells Cloudflare to build with Node 22. Or upload from your machine:

```bash
npm run build
npx wrangler pages deploy dist --project-name davidx3d
```
