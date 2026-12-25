const DEFAULT_REVEAL_AT = "2027-01-06T22:00:00Z";

export function getRevealAt() {
  const configured = process.env.REVEAL_AT;
  const allowOverride = process.env.VERCEL_ENV !== "production";
  const override = allowOverride ? process.env.REVEAL_AT_OVERRIDE : undefined;
  const candidate = override || configured || DEFAULT_REVEAL_AT;
  const date = new Date(candidate);
  return Number.isNaN(date.getTime()) ? new Date(DEFAULT_REVEAL_AT) : date;
}
