# kristianbonnici.github.io

My personal site, live at [kristianbonnici.github.io](https://kristianbonnici.github.io).

Built with [Astro](https://astro.build) as plain static files and deployed to GitHub Pages by
`.github/workflows/deploy.yml` on every push to `master`.

## Develop

Requires Node 22.12 or later.

```sh
npm install
npm run dev       # http://localhost:4321
npm run check     # type-check
npm run build     # static site in dist/
npm run preview   # serve the build
```

## Editing content

Most of the page comes from [`src/data/profile.ts`](src/data/profile.ts): the title, links,
experience and education. The about text is in [`src/pages/index.astro`](src/pages/index.astro).

## Activity

The activity section shows a year of git contributions and agent runs on personal projects, from
daily and weekly totals only. Dev Stats on the owner's Mac writes them (`devstats public-activity`),
and [`scripts/activity/publish.sh`](scripts/activity/publish.sh) puts them on the `activity-data`
branch and starts a build, which reads them from there. Without that branch, the build uses the copy
in `src/data/activity.json`; `npm run activity` refreshes it by hand.
