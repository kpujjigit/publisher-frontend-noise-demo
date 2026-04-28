import * as Sentry from "@sentry/nextjs";
import { injectFailure } from "@/lib/inject-failure";
import {
  randomRouteTemplate,
  randomRelease,
  randomDeviceClass,
  randomCountry,
  randomLcpBucket,
  randomClsBucket,
  uuid,
} from "@/lib/data";

export async function POST() {
  return await Sentry.startSpan(
    {
      name: "page.render",
      op: "http.server",
      attributes: {
        user_session_id: uuid(),
        page_url_hash: uuid().slice(0, 12),
        request_id: uuid(),
      },
    },
    async (span) => {
      const release = randomRelease();
      span.setAttribute("route_template", randomRouteTemplate());
      span.setAttribute("release", release);
      span.setAttribute("device_class", randomDeviceClass());
      span.setAttribute("country", randomCountry());

      const outcome = await injectFailure({ slowRate: 0.05, errorRate: 0.02, span });

      span.setAttribute("lcp_bucket", randomLcpBucket(release));
      span.setAttribute("cls_bucket", randomClsBucket());

      if (outcome === "error") {
        return new Response(JSON.stringify({ status: "error" }), { status: 500 });
      }
      return Response.json({ status: outcome, release });
    }
  );
}
