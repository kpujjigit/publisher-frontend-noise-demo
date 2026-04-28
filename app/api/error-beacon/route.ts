import * as Sentry from "@sentry/nextjs";
import {
  randomErrorOriginAndFilter,
  randomScriptProvider,
  randomErrorClass,
  randomRelease,
  uuid,
} from "@/lib/data";

// error.thirdparty: the headline experience for the demo. Each invocation simulates
// an error event a publisher's instrumented page would emit. The `filter_action`
// attribute captures what `thirdPartyErrorFilter` would do with it — `filtered_out`
// for ad / analytics scripts, `captured` for first-party errors, `passthrough` for
// the OneTrust-style consent-script case the integration leaves alone.
export async function POST() {
  return await Sentry.startSpan(
    {
      name: "error.thirdparty",
      op: "http.server",
      attributes: {
        user_session_id: uuid(),
        request_id: uuid(),
      },
    },
    async (span) => {
      const { origin, filter_action } = randomErrorOriginAndFilter();
      const release = randomRelease();
      const errorClass = randomErrorClass();

      span.setAttribute("error_origin", origin);
      span.setAttribute("script_provider", randomScriptProvider());
      span.setAttribute("release", release);
      span.setAttribute("filter_action", filter_action);
      span.setAttribute("error_class", errorClass);

      // Only first-party (filter_action=captured) errors actually surface as exceptions —
      // those are the ones a real `thirdPartyErrorFilter` would let through. Third-party
      // ones still leave a span (so dashboards can chart what's being suppressed) but
      // don't trip the alerting / issue stream.
      if (filter_action === "captured") {
        Sentry.captureException(new Error(`first_party:${errorClass}`));
      }

      return Response.json({ origin, filter_action, error_class: errorClass });
    }
  );
}
