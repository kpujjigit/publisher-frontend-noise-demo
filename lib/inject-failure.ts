// Controlled failure injection. Defaults: 5% slow, 2% error.
// Exception: error.thirdparty pre-decides outcome from the origin/filter pair.

type SpanLike = { setAttribute: (k: string, v: string | number | boolean) => void };

const ERROR_CODES = ["VALIDATION_FAILED", "DOWNSTREAM_TIMEOUT", "RATE_LIMITED", "INTERNAL_ERROR"] as const;

export async function injectFailure(opts: {
  slowRate: number;
  errorRate: number;
  span: SpanLike;
}): Promise<"ok" | "slow" | "error"> {
  const r = Math.random();
  if (r < opts.errorRate) {
    const code = ERROR_CODES[Math.floor(Math.random() * ERROR_CODES.length)];
    opts.span.setAttribute("status", "error");
    opts.span.setAttribute("error_code", code);
    return "error";
  }
  if (r < opts.errorRate + opts.slowRate) {
    opts.span.setAttribute("status", "slow");
    await new Promise((res) => setTimeout(res, 600 + Math.random() * 1400));
    return "slow";
  }
  opts.span.setAttribute("status", "ok");
  return "ok";
}
