import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export function createOwnerToken() {
  return randomBytes(32).toString("base64url");
}

export function createSlug() {
  return randomBytes(12).toString("base64url");
}

export function hashOwnerToken(token: string) {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function ownerTokenMatches(token: string, storedHash: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token) || !/^[a-f0-9]{64}$/.test(storedHash)) {
    return false;
  }
  const submittedHash = Buffer.from(hashOwnerToken(token), "hex");
  const expectedHash = Buffer.from(storedHash, "hex");
  return timingSafeEqual(submittedHash, expectedHash);
}

export function ownerCookieName(slug: string) {
  return `mizwad_owner_${slug}`;
}
