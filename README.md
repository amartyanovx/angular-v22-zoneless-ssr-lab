# Angular v22 Zoneless SSR Lab

Playground for **Angular 22** with **zoneless change detection**, **server-side rendering**, standalone components, Signal Forms, SCSS, Vitest and **Oxlint** as the only linter.

## Stack

| Tool | Version / mode |
| --- | --- |
| Angular CLI | 22.3.x |
| Change detection | Zoneless (no `zone.js`), default `OnPush` kept |
| Rendering | SSR + prerendering via `@angular/ssr` |
| Components | Standalone |
| Forms | Signal Forms (`@angular/forms/signals`) |
| Styles | SCSS |
| Unit tests | Vitest (`@angular/build:unit-test`) |
| SSR test | Node test runner + Supertest |
| Linter | Oxlint (`oxlint`) |

## Scripts

| Script | Description |
| --- | --- |
| `npm start` | Development server on `http://localhost:4200/` with SSR |
| `npm run build` | Production build (browser + server bundles in `dist/`) |
| `npm test` | Unit tests with Vitest |
| `npm run test:ssr` | Build and run the SSR smoke test with Supertest |
| `npm run lint` | Lint the workspace with Oxlint |
| `npm run serve:ssr` | Serve the built SSR bundle on `http://localhost:4000/` (run `npm run build` first) |

## Profile form

`src/app/profile/profile-form.ts` implements a five-field profile form with Signal Forms:

| Field | Validation |
| --- | --- |
| `fullName` | required, 2–60 characters |
| `username` | required, min 3, lowercase pattern, async availability check |
| `email` | required, email format, async availability check |
| `age` | required, 18–120 |
| `bio` | max 200 characters |

The mock API in `src/app/profile/profile-api.ts` answers availability checks after a delay and simulates a delayed save. Async validators use `validateAsync()` with a debounced `resource`; the summary panel and the submit button read field state reactively. The component does not set `changeDetection`, so the framework default `OnPush` strategy is preserved.

The unit tests cover an invalid empty form, a valid form after async checks, taken username and email responses, the submit state, and zoneless DOM updates in TestBed.

## Zoneless setup

The app does not depend on `zone.js`:

- `zone.js` is absent from `dependencies` and from the `polyfills` of `angular.json`.
- No `provideZoneChangeDetection()` is used in `app.config.ts`.
- Angular 22 enables zoneless change detection by default, so no extra provider is required.

## SSR

`src/server.ts` starts an Express 5 server that renders the Angular app. `npm run serve:ssr` runs the compiled server from `dist/angular-v22-zoneless-ssr-lab/server/server.mjs`; set `PORT` to override the default port `4000`.

The SSR runtime validates the `Host` header, so `security.allowedHosts` in `angular.json` lists `localhost` and `127.0.0.1`. Add your deployment hostname there, or set the `NG_ALLOWED_HOSTS` environment variable (comma-separated list) before exposing the server publicly.

`npm run test:ssr` builds the app and runs `tests/ssr.test.mjs`, which imports the compiled server handler and asserts the server-rendered profile page with Supertest.

## Baseline

Measured on 2026-11-26 against the production build: Angular 22.3.0, Node 26.13.0, npm 12.2.1, Lighthouse 13.6.0 (headless Chrome 158, default mobile emulation with simulated throttling), Windows 10 x64.

| Metric | Value |
| --- | --- |
| Build: initial browser total (raw / estimated transfer) | 245.64 kB / 69.39 kB |
| Build: initial JS (`main`) | 245.16 kB |
| Build: global styles | 485 B |
| Build: `dist/browser` total | 265 KB |
| Build: `dist/server` total | 1,571 KB |
| TTFB: cold request | 35.5 ms |
| TTFB: median of 5 warm requests | 1.3 ms |
| Lighthouse performance | 100 (3 of 3 runs) |
| Lighthouse accessibility | 100 (3 of 3 runs) |
| Hydration errors (console errors + page errors) | 0 |
| Unit tests | 9 of 9 passed |
| SSR form fields present in HTML | 5 of 5 |
| `zone.js` | absent (`npm ls zone.js` empty, 0 references in browser bundle) |
| `provideZoneChangeDetection` | absent from all sources |

Method: `npm ci && npm run build`, then `npm run serve:ssr` on `localhost:4000`. TTFB was measured with `curl -w '%{time_starttransfer}'` (one cold request, then 5 warm requests). Lighthouse was run three times with `--only-categories=performance,accessibility`; all runs scored 100/100. Hydration was checked in headless Chrome by loading the SSR page, confirming a single `app-root`/`form` and 5 form controls, then exercising async validation and submit; the browser console and page error streams stayed empty.

## Repository rules

See `AGENTS.md`: strict TypeScript, no overridden `OnPush`, and no comments in code.
