import * as Sentry from "@sentry/nextjs";
import {
  randomAnalyticsProvider,
  randomEventType,
  randomDispatchStatus,
  randomLatencyBucket,
  uuid,
} from "@/lib/data";

export async function POST() {
  return await Sentry.startSpan(
    {
      name: "analytics.dispatch",
      op: "http.server",
      attributes: {
        user_session_id: uuid(),
        event_id: uuid(),
      },
    },
    async (span) => {
      const provider = randomAnalyticsProvider();
      span.setAttribute("analytics_provider", provider);
      span.setAttribute("event_type", randomEventType());

      const status = randomDispatchStatus(provider);
      span.setAttribute("dispatch_status", status);
      span.setAttribute("latency_ms_bucket", randomLatencyBucket());

      return Response.json({ provider, dispatch_status: status });
    }
  );
}
