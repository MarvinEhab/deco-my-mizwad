import { describe, expect, it } from "vitest";
import { messageInputSchema } from "../../src/lib/manger-input";
import { hashClientIp } from "../../src/lib/ip-hash";

describe("visitor message input", () => {
  it("counts a multi-code-point emoji as one grapheme and normalizes an empty name to anonymous", () => {
    const result = messageInputSchema.safeParse({
      senderName: "  ",
      body: "👨‍👩‍👧‍👦",
      decoration: "lamb",
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.senderName).toBeNull();
  });

  it("rejects overlong text and unknown decoration values", () => {
    const overlong = "a\u0301".repeat(501);
    expect(
      messageInputSchema.safeParse({ senderName: null, body: overlong, decoration: "lamb" })
        .success,
    ).toBe(false);
    expect(
      messageInputSchema.safeParse({ senderName: null, body: "hello", decoration: "unknown" })
        .success,
    ).toBe(false);
  });

  it("hashes addresses with the configured secret salt", () => {
    const first = hashClientIp("203.0.113.10", "a-secure-test-salt-with-at-least-32-chars");
    expect(first).toMatch(/^[a-f0-9]{64}$/);
    expect(hashClientIp("203.0.113.10", "another-test-salt-with-at-least-32-chars")).not.toBe(first);
  });
});
