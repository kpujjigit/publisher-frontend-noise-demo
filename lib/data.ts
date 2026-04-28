// Synthetic data generators for the demo. Bucket boundaries documented inline
// so dashboards stay coherent across runs.

const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
const weighted = <T,>(pairs: ReadonlyArray<readonly [T, number]>): T => {
  const total = pairs.reduce((s, [, w]) => s + w, 0);
  let r = Math.random() * total;
  for (const [v, w] of pairs) {
    if ((r -= w) <= 0) return v;
  }
  return pairs[pairs.length - 1][0];
};

export const ROUTE_TEMPLATES = ["/", "/recipes/[slug]", "/category/[slug]", "/search"] as const;
export const RELEASES = ["v2.18.0", "v2.18.1"] as const;
export const DEVICE_CLASSES = ["desktop", "mobile", "tablet"] as const;
export const COUNTRIES = ["US", "CA", "GB", "AU", "OTHER"] as const;

export const AD_PROVIDERS = ["adthrive", "gam", "prebid", "amazon_apstag"] as const;
export const AD_UNIT_TYPES = ["above_fold_leaderboard", "in_content_rect", "sidebar_skyscraper", "sticky_footer"] as const;
export const FILL_STATUSES = ["filled", "passback", "timeout", "error"] as const;
export const BID_REVENUE_BUCKETS = ["0", "0-0.5", "0.5-2", "2-10", "10+"] as const;
// latency_ms_bucket boundaries: 0-100 / 100-500 / 500-2000 / 2000+
export const LATENCY_BUCKETS = ["0-100", "100-500", "500-2000", "2000+"] as const;

export const CONTENT_TYPES = ["recipe", "article", "category_index", "home"] as const;
export const IMAGE_COUNT_BUCKETS = ["0-5", "6-15", "16+"] as const;
// LCP buckets: <2.5s good / 2.5-4s needs improvement / >4s poor (web.dev thresholds)
export const LCP_BUCKETS = ["<2.5s", "2.5-4s", ">4s"] as const;
// INP buckets: <200ms good / 200-500ms needs improvement / >500ms poor
export const INP_BUCKETS = ["<200ms", "200-500ms", ">500ms"] as const;
// CLS buckets: <0.1 good / 0.1-0.25 needs improvement / >0.25 poor
export const CLS_BUCKETS = ["<0.1", "0.1-0.25", ">0.25"] as const;

export const ANALYTICS_PROVIDERS = ["gtm", "ga4", "segment", "internal_beacon"] as const;
export const EVENT_TYPES = ["page_view", "ad_impression", "outbound_click", "engagement"] as const;
export const DISPATCH_STATUSES = ["ok", "blocked_by_consent", "network_error", "timeout"] as const;

export const ERROR_ORIGINS = ["first_party", "third_party_ad", "third_party_analytics", "third_party_consent"] as const;
export const SCRIPT_PROVIDERS = ["adthrive", "gtm", "onetrust", "internal"] as const;
export const FILTER_ACTIONS = ["captured", "filtered_out", "passthrough"] as const;
export const ERROR_CLASSES = ["type_error", "network_error", "timeout", "script_error", "cors_error"] as const;

export function randomRouteTemplate() { return pick(ROUTE_TEMPLATES); }
export function randomDeviceClass() { return pick(DEVICE_CLASSES); }
export function randomCountry() { return pick(COUNTRIES); }
export function randomAdProvider() { return pick(AD_PROVIDERS); }
export function randomAdUnitType() { return pick(AD_UNIT_TYPES); }
export function randomBidRevenueBucket() { return pick(BID_REVENUE_BUCKETS); }
export function randomContentType() { return pick(CONTENT_TYPES); }
export function randomImageCountBucket() { return pick(IMAGE_COUNT_BUCKETS); }
export function randomAnalyticsProvider() { return pick(ANALYTICS_PROVIDERS); }
export function randomEventType() { return pick(EVENT_TYPES); }
export function randomScriptProvider() { return pick(SCRIPT_PROVIDERS); }
export function randomErrorClass() { return pick(ERROR_CLASSES); }

// Releases are weighted 60/40 toward v2.18.0 to make v2.18.1 feel like a partial rollout.
export function randomRelease() {
  return weighted([["v2.18.0", 60], ["v2.18.1", 40]]);
}

// LCP distribution depends on release — v2.18.1 has a 30%-poor regression.
export function randomLcpBucket(release: string) {
  if (release === "v2.18.1") {
    return weighted([["<2.5s", 40], ["2.5-4s", 30], [">4s", 30]] as const);
  }
  return weighted([["<2.5s", 75], ["2.5-4s", 20], [">4s", 5]] as const);
}

export function randomInpBucket(release: string) {
  if (release === "v2.18.1") {
    return weighted([["<200ms", 55], ["200-500ms", 30], [">500ms", 15]] as const);
  }
  return weighted([["<200ms", 80], ["200-500ms", 17], [">500ms", 3]] as const);
}

export function randomClsBucket() {
  return weighted([["<0.1", 75], ["0.1-0.25", 20], [">0.25", 5]] as const);
}

export function randomLatencyBucket() {
  return weighted([
    ["0-100", 60],
    ["100-500", 30],
    ["500-2000", 8],
    ["2000+", 2],
  ] as const);
}

// Fill outcome by provider — passbacks higher on prebid, timeouts higher on adthrive
// in the demo (illustrative, not real-world data).
export function randomFillStatus(provider: string) {
  switch (provider) {
    case "adthrive":
      return weighted([["filled", 78], ["passback", 10], ["timeout", 9], ["error", 3]] as const);
    case "prebid":
      return weighted([["filled", 65], ["passback", 25], ["timeout", 7], ["error", 3]] as const);
    case "amazon_apstag":
      return weighted([["filled", 70], ["passback", 18], ["timeout", 8], ["error", 4]] as const);
    case "gam":
    default:
      return weighted([["filled", 85], ["passback", 8], ["timeout", 5], ["error", 2]] as const);
  }
}

// Analytics dispatch — GTM is most likely to be blocked by consent.
export function randomDispatchStatus(provider: string) {
  if (provider === "gtm") {
    return weighted([["ok", 70], ["blocked_by_consent", 22], ["network_error", 5], ["timeout", 3]] as const);
  }
  return weighted([["ok", 88], ["blocked_by_consent", 6], ["network_error", 4], ["timeout", 2]] as const);
}

// The headline distribution: ~70% of error events come from third-party origins,
// matching the typical publisher pattern where ad/analytics scripts dominate the
// raw event stream (toned down so the demo dashboards have variety).
// thirdPartyErrorFilter would set filter_action accordingly.
export function randomErrorOriginAndFilter() {
  const origin = weighted([
    ["third_party_ad", 50],
    ["third_party_analytics", 20],
    ["third_party_consent", 5],
    ["first_party", 25],
  ] as const);
  let filter_action: "captured" | "filtered_out" | "passthrough";
  if (origin === "first_party") filter_action = "captured";
  else if (origin === "third_party_ad" || origin === "third_party_analytics") filter_action = "filtered_out";
  else filter_action = "passthrough";
  return { origin, filter_action } as const;
}

export function uuid() {
  return crypto.randomUUID();
}
