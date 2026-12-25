import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { describe, expect, it } from "vitest";
import * as schema from "../../src/db/schema";
import { addMangerMessage, getMangerSummary, insertManger } from "../../src/lib/manger-service";

async function applyMigrations(db: PGlite) {
  const directory = join(process.cwd(), "src/db/migrations");
  const files = (await readdir(directory))
    .filter((file) => /^\d+_.*\.sql$/.test(file))
    .sort();
  for (const file of files) await db.exec(await readFile(join(directory, file), "utf8"));
}

describe("message persistence and per-manger rate limit", () => {
  it("accepts 20 messages per hour per IP hash and returns only decoration summary", async () => {
    const client = await PGlite.create();
    try {
      await applyMigrations(client);
      const database = drizzle(client, { schema });
      const manger = await insertManger(database, {
        slug: "rateLimitTestSlug",
        title: "Test manger",
        theme: "stable",
        ownerHash: "1".repeat(64),
        revealAt: new Date("2027-01-06T22:00:00.000Z"),
      });

      for (let i = 0; i < 20; i++) {
        await expect(
          addMangerMessage(database, {
            mangerId: manger.id,
            senderName: i === 0 ? null : "Visitor",
            body: `Message ${i}`,
            decoration: "star",
            ipHash: "a".repeat(64),
          }),
        ).resolves.toMatch(/^[0-9a-f-]{36}$/);
      }
      await expect(
        addMangerMessage(database, {
          mangerId: manger.id,
          senderName: "Visitor",
          body: "The next message is blocked",
          decoration: "orb",
          ipHash: "a".repeat(64),
        }),
      ).resolves.toBeNull();

      const summary = await getMangerSummary(database, manger.slug);
      expect(summary).toMatchObject({ messageCount: 20, decorationTypes: ["star"] });
      expect(summary).not.toHaveProperty("body");
      expect(summary).not.toHaveProperty("senderName");
      expect(await addMangerMessage(database, {
        mangerId: manger.id,
        senderName: null,
        body: "Another visitor",
        decoration: "leaf",
        ipHash: "b".repeat(64),
      })).toMatch(/^[0-9a-f-]{36}$/);
    } finally {
      await client.close();
    }
  });
});
