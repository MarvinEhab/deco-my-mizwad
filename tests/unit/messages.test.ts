import { describe, expect, it } from "vitest";
import ar from "../../src/messages/ar.json";
import en from "../../src/messages/en.json";

describe("route messages", () => {
  it("provides a translated title for every placeholder route", () => {
    expect(Object.keys(ar.Routes)).toEqual(Object.keys(en.Routes));
    expect(Object.values(ar.Routes).every(Boolean)).toBe(true);
    expect(Object.values(en.Routes).every(Boolean)).toBe(true);
  });
});
