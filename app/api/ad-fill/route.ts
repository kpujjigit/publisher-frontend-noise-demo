import * as Sentry from "@sentry/nextjs";
import {
  randomAdProvider,
  randomAdUnitType,
  randomDeviceClass,
  randomFillStatus,
  randomBidRevenueBucket,
  randomLatencyBucket,
  uuid,
} from "@/lib/data";

export async function POST() {
  return await Sentry.startSpan(
    {
      name: "ad.fill",
      op: "http.server",
      attributes: {
        user_session_id: uuid(),
        request_id: uuid(),
        ad_unit_id: `unit_${uuid().slice(0, 8)}`,
      },
    },
    async (span) => {
      const provider = randomAdProvider();
      span.setAttribute("ad_provider", provider);
      span.setAttribute("ad_unit_type", randomAdUnitType());
      span.setAttribute("device_class", randomDeviceClass());

      const fillStatus = randomFillStatus(provider);
      span.setAttribute("fill_status", fillStatus);
      // Filled ads carry revenue; passback / timeout / error => 0.
      span.setAttribute(
        "bid_revenue_bucket",
        fillStatus === "filled" ? randomBidRevenueBucket() : "0"
      );
      span.setAttribute("latency_ms_bucket", randomLatencyBucket());

      // ad.fill never throws to the caller — ad-layer failures don't take down the page.
      // The fill_status attribute is how dashboards see them.
      return Response.json({ provider, fill_status: fillStatus });
    }
  );
}
