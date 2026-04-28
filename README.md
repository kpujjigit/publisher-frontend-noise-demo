# publisher-frontend-noise-demo

A sample publisher web property (recipe-blog style) instrumented with Sentry custom spans, demonstrating how to map critical user experiences to dashboards for a publisher carrying third-party ad and analytics scripts.

## What this demonstrates

- **Custom span attribute instrumentation** for the page-render lifecycle: `page.render`, `ad.fill`, `content.paint`, `analytics.dispatch`, `error.thirdparty`.
- **Third-party error filter pattern** — the `error.thirdparty` route emits `filter_action` (`captured` / `filtered_out` / `passthrough`) so dashboards can show what the `thirdPartyErrorFilter` integration would drop versus keep.
- **RUM / Core Web Vitals shape** — `lcp_ms_bucket`, `inp_ms_bucket`, `cls_bucket` on `content.paint`, plus a `release` attribute that lets dashboards do release-over-release CWV comparisons.
- **Release regression** — the load script distributes traffic across two simulated releases (`v2.18.0` and `v2.18.1`); `v2.18.1` injects degraded LCP so the regression is visible in dashboards.
- **Controlled failure injection** — realistic distributions of slow / errored / passback / timeout outcomes for non-trivial dashboard signal.
- **Span naming + attribute conventions** aligned with OTEL semantic conventions.

## Setup

1. `cp .env.example .env` and set `NEXT_PUBLIC_SENTRY_DSN` to your Sentry project's DSN.
2. `npm install`
3. `npm run dev` — server on http://localhost:3000.
4. `npm run load` — in another terminal; generates ~500 spans per route across both releases.

Override request count: `LOAD_N=1000 npm run load`.

## Routes

| Route | Span | What it models |
|---|---|---|
| `POST /api/page-view` | `page.render` | Per-page render lifecycle root span. |
| `POST /api/ad-fill` | `ad.fill` | Ad provider fill outcome (filled / passback / timeout / error). |
| `POST /api/content-paint` | `content.paint` | Content render with CWV-shaped attributes. |
| `POST /api/analytics-dispatch` | `analytics.dispatch` | Analytics beacon dispatch (GTM / GA4 / Segment / internal). |
| `POST /api/error-beacon` | `error.thirdparty` | Captures simulated errors with `filter_action` (showcasing third-party filter behavior). |

## License

MIT
