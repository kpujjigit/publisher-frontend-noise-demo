// Hits each instrumented route N times to populate Sentry with span data.
//   npm run load
//   LOAD_N=1000 npm run load
//   LOAD_BASE=http://localhost:3000 npm run load

const ROUTES = [
  "/api/page-view",
  "/api/ad-fill",
  "/api/content-paint",
  "/api/analytics-dispatch",
  "/api/error-beacon",
];

const REQUESTS_PER_ROUTE = parseInt(process.env.LOAD_N ?? "500", 10);
const BASE_URL = process.env.LOAD_BASE ?? "http://localhost:3000";
const CONCURRENCY = parseInt(process.env.LOAD_CONCURRENCY ?? "10", 10);

async function hit(route: string) {
  try {
    const res = await fetch(BASE_URL + route, { method: "POST" });
    return res.ok ? "ok" : "err";
  } catch {
    return "err";
  }
}

async function runRoute(route: string) {
  console.log(`Hitting ${route} x ${REQUESTS_PER_ROUTE} (concurrency=${CONCURRENCY})...`);
  let ok = 0, err = 0, inflight = 0, dispatched = 0;
  await new Promise<void>((resolve) => {
    const dispatch = () => {
      while (inflight < CONCURRENCY && dispatched < REQUESTS_PER_ROUTE) {
        inflight++;
        dispatched++;
        hit(route).then((r) => {
          if (r === "ok") ok++; else err++;
          inflight--;
          if (dispatched === REQUESTS_PER_ROUTE && inflight === 0) resolve();
          else dispatch();
        });
      }
    };
    dispatch();
  });
  console.log(`  -> ok=${ok} err=${err}`);
}

async function main() {
  const start = Date.now();
  for (const route of ROUTES) {
    await runRoute(route);
  }
  const elapsed = ((Date.now() - start) / 1000).toFixed(1);
  console.log(`\nDone. ~${ROUTES.length * REQUESTS_PER_ROUTE} requests in ${elapsed}s.`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
