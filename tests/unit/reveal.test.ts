import { afterEach, describe, expect, it, vi } from "vitest";
import { getRevealAt } from "../../src/lib/reveal";

afterEach(() => vi.unstubAllEnvs());

describe("server reveal time", () => {
  it("uses the test override outside production", () => {
    vi.stubEnv("REVEAL_AT", "2027-01-06T22:00:00Z");
    vi.stubEnv("REVEAL_AT_OVERRIDE", "2026-12-25T00:00:00Z");
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(getRevealAt().toISOString()).toBe("2026-12-25T00:00:00.000Z");
  });

  it("ignores the test override in production", () => {
    vi.stubEnv("REVEAL_AT", "2027-01-06T22:00:00Z");
    vi.stubEnv("REVEAL_AT_OVERRIDE", "2026-12-25T00:00:00Z");
    vi.stubEnv("VERCEL_ENV", "production");
    expect(getRevealAt().toISOString()).toBe("2027-01-06T22:00:00.000Z");
  });
});
