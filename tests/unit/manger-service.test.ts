import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { describe, expect, it } from "vitest";
import * as schema from "../../src/db/schema";
import { insertManger } from "../../src/lib/manger-service";
import {
  createOwnerToken,
  createSlug,
  hashOwnerToken,
  ownerTokenMatches,
} from "../../src/lib/owner-token";

describe("manger owner credentials", () => {
  it("stores only the SHA-256 owner-token hash and creates a random public slug", async () => {
    const migration = await readFile(
      join(process.cwd(), "src/db/migrations/0000_foundation.sql"),
      "utf8",
    );
    const client = await PGlite.create();
    try {
      await client.exec(migration);
      const database = drizzle(client, { schema });
      const token = createOwnerToken();
      const slug = createSlug();
      const ownerHash = hashOwnerToken(token);

      expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
      expect(slug).toMatch(/^[A-Za-z0-9_-]{16}$/);
      expect(ownerHash).toMatch(/^[a-f0-9]{64}$/);
      expect(ownerHash).not.toContain(token);
      expect(ownerTokenMatches(token, ownerHash)).toBe(true);
      expect(ownerTokenMatches(createOwnerToken(), ownerHash)).toBe(false);

      await insertManger(database, {
        slug,
        title: "A manger",
        theme: "stable",
        ownerHash,
        revealAt: new Date("2027-01-06T22:00:00.000Z"),
      });
      const stored = await database
        .select({ ownerHash: schema.mangers.ownerHash })
        .from(schema.mangers);
      expect(stored).toEqual([{ ownerHash }]);
    } finally {
      await client.close();
    }
  });
});
