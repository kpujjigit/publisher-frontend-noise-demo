import * as Sentry from "@sentry/nextjs";
import { injectFailure } from "@/lib/inject-failure";
import {
  randomContentType,
  randomImageCountBucket,
  randomRelease,
  randomLcpBucket,
  randomInpBucket,
  uuid,
} from "@/lib/data";

export async function POST() {
  return await Sentry.startSpan(
    {
      name: "content.paint",
      op: "http.server",
      attributes: {
        user_session_id: uuid(),
        page_url_hash: uuid().slice(0, 12),
      },
    },
    async (span) => {
      const release = randomRelease();
      span.setAttribute("content_type", randomContentType());
      span.setAttribute("image_count_bucket", randomImageCountBucket());
      span.setAttribute("release", release);

      const outcome = await injectFailure({ slowRate: 0.05, errorRate: 0.01, span });

      span.setAttribute("lcp_ms_bucket", randomLcpBucket(release));
      span.setAttribute("inp_ms_bucket", randomInpBucket(release));

      if (outcome === "error") {
        return new Response(JSON.stringify({ status: "error" }), { status: 500 });
      }
      return Response.json({ status: outcome, release });
    }
  );
}
