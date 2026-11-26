# Angular v22 Zoneless SSR Lab

Playground for **Angular 22** with **zoneless change detection**, **server-side rendering**, standalone components, SCSS, Vitest and **Oxlint** as the only linter.

## Stack

| Tool | Version / mode |
| --- | --- |
| Angular CLI | 22.3.x |
| Change detection | Zoneless (no `zone.js`) |
| Rendering | SSR + prerendering via `@angular/ssr` |
| Components | Standalone |
| Styles | SCSS |
| Tests | Vitest (`@angular/build:unit-test`) |
| Linter | Oxlint (`oxlint`) |

## Scripts

| Script | Description |
| --- | --- |
| `npm start` | Development server on `http://localhost:4200/` with SSR |
| `npm run build` | Production build (browser + server bundles in `dist/`) |
| `npm test` | Unit tests with Vitest |
| `npm run lint` | Lint the workspace with Oxlint |
| `npm run serve:ssr` | Serve the built SSR bundle on `http://localhost:4000/` (run `npm run build` first) |

## Zoneless setup

The app does not depend on `zone.js`:

- `zone.js` is absent from `dependencies` and from the `polyfills` of `angular.json`.
- No `provideZoneChangeDetection()` is used in `app.config.ts`.
- Angular 22 enables zoneless change detection by default, so no extra provider is required.

## SSR

`src/server.ts` starts an Express 5 server that renders the Angular app. `npm run serve:ssr` runs the compiled server from `dist/angular-v22-zoneless-ssr-lab/server/server.mjs`; set `PORT` to override the default port `4000`.

The SSR runtime validates the `Host` header, so `security.allowedHosts` in `angular.json` lists `localhost` and `127.0.0.1`. Add your deployment hostname there, or set the `NG_ALLOWED_HOSTS` environment variable (comma-separated list) before exposing the server publicly.
