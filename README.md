# Engida Lishan portfolio

[![deploy](https://github.com/engida32/engida/actions/workflows/deploy.yml/badge.svg)](https://github.com/engida32/engida/actions/workflows/deploy.yml)
![License: MIT](https://img.shields.io/badge/license-MIT-blue)

Static portfolio and case studies for Engida Lishan: https://engida.devs.et/

![Home page: headline, copy-email control, and the selected-work section](.github/assets/screenshot.png)

Built with Next.js App Router, Tailwind CSS, and shadcn/ui. The static export is mirrored to `engida.devs.et` over WebDAV, with GitHub Pages kept as a backup.

## What is in here

- `app/page.tsx` — home: profile rail, experience, featured case studies, more work, and the CV download
- `app/about/page.tsx` — how I work, experience, and provenance
- `content/` — every public claim lives in typed modules (`case-studies.ts`, `clients.ts`, `projects.ts`, `platforms.ts`, `experience.ts`, `profile.ts`, `about.ts`) composed by `work.ts`
- `PROVENANCE.md` — the source for each claim in `content/`; a claim without a row does not ship
- `components/site/` — page components; `lib/` — shared helpers
- `scripts/` — the WebDAV mirror (`deploy-webdav.mjs`), the upload planner (`upload-plan.mjs`), post-deploy checks (`verify-deploy.mjs`), and a local static server (`serve-out.mjs`)
- `deploy/webdav/.htaccess` — security headers, caching, and the canonical redirect, shipped with the export
- `tests/` — Vitest unit and build tests, plus 14 Playwright specs covering accessibility, responsive layout, links, previews, the shell, case studies, the home page, interactions, and the not-found page

## Local development

```bash
npm install
npm run dev
```

`npm run preview` serves an existing `out/` export locally when you want to inspect the real artifact instead of the dev server.

## Checks

```bash
npm run check
```

`check` runs lint and typecheck, then the unit tests, a base-path build and verifier, a production build and build tests, and finally Playwright against the same `out/` directory.

## Deployment

Pull requests run the full check suite without deploying. Pushes to `main` run the same suite, deploy GitHub Pages first, mirror the same tested artifact to `engida.devs.et` over WebDAV, upload `.htaccess`, and verify both sites.

## Backup domain

GitHub Pages serves the same export at https://engida.is-a.dev/ as a backup for the primary https://engida.devs.et/. The backup is intentionally a mirror: canonical URLs, icons, the social image, `robots.txt`, and `sitemap.xml` point to the primary domain.

GitHub Pages does not allow custom response headers, so the backup does not send the CSP, HSTS, `X-Frame-Options`, or related headers that `deploy/webdav/.htaccess` applies to the primary. If the backup must act as a fully independent disaster-recovery site, put it behind a proxy that adds those headers and make its canonical and asset URLs self-contained.
