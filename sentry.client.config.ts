import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.SENTRY_ENVIRONMENT ?? "demo",
  tracesSampleRate: 1.0,
  sendDefaultPii: false,
  // In a real publisher app you'd enable thirdPartyErrorFilterIntegration here.
  // The demo emits filter_action attributes server-side instead, so the same
  // dashboards work without depending on browser SDK behavior.
});
