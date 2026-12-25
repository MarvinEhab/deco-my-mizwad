import { createHmac } from "node:crypto";

export function hashClientIp(ip: string, salt: string) {
  if (salt.length < 32) throw new Error("IP_HASH_SALT must be at least 32 characters");
  return createHmac("sha256", salt).update(ip, "utf8").digest("hex");
}

export function clientIpFromHeaders(headers: Headers) {
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwardedFor = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwardedFor || "unknown";
}
