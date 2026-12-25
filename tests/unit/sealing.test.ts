import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { describe, expect, it } from "vitest";
import * as schema from "../../src/db/schema";
import { addMangerMessage, deleteMangerMessage, getMangerViewData, insertManger, reportMangerMessage } from "../../src/lib/manger-service";
import { createOwnerToken, hashOwnerToken } from "../../src/lib/owner-token";

async function applyMigrations(db: PGlite) {
  const directory = join(process.cwd(), "src/db/migrations");
  const files = (await readdir(directory))
    .filter((file) => /^\d+_.*\.sql$/.test(file))
    .sort();
  for (const file of files) await db.exec(await readFile(join(directory, file), "utf8"));
}

describe("server-side message sealing", () => {
  it("does not select or serialize message names or text before reveal or for non-owners", async () => {
    const client = await PGlite.create();
    const queries: string[] = [];
    try {
      await applyMigrations(client);
      const database = drizzle(client, {
        schema,
        logger: { logQuery: (query) => queries.push(query) },
      });
      const token = createOwnerToken();
      const slug = "sealedTestSlug12";
      const revealAt = new Date("2027-01-06T22:00:00.000Z");
      const manger = await insertManger(database, {
        slug,
        title: "Test manger",
        theme: "stable",
        ownerHash: hashOwnerToken(token),
        revealAt,
      });
      await addMangerMessage(database, {
        mangerId: manger.id,
        senderName: "PRIVATE_SENDER_MARKER",
        body: "PRIVATE_BODY_MARKER",
        decoration: "star",
        ipHash: "c".repeat(64),
      });

      queries.length = 0;
      const beforeReveal = await getMangerViewData(
        database,
        slug,
        token,
        new Date("2027-01-06T21:59:59.999Z"),
      );
      expect(beforeReveal?.messages).toBeNull();
      expect(JSON.stringify(beforeReveal)).not.toContain("PRIVATE_SENDER_MARKER");
      expect(JSON.stringify(beforeReveal)).not.toContain("PRIVATE_BODY_MARKER");
      expect(queries.some((query) => /sender_name|\bbody\b/i.test(query))).toBe(false);

      queries.length = 0;
      const notOwner = await getMangerViewData(
        database,
        slug,
        createOwnerToken(),
        new Date("2027-01-06T22:00:00.000Z"),
      );
      expect(notOwner?.isOwner).toBe(false);
      expect(notOwner?.messages).toBeNull();
      expect(JSON.stringify(notOwner)).not.toContain("PRIVATE_SENDER_MARKER");
      expect(JSON.stringify(notOwner)).not.toContain("PRIVATE_BODY_MARKER");
      expect(queries.some((query) => /sender_name|\bbody\b/i.test(query))).toBe(false);

      const ownerAfterReveal = await getMangerViewData(
        database,
        slug,
        token,
        revealAt,
      );
      expect(ownerAfterReveal?.messages).toEqual([
        expect.objectContaining({
          senderName: "PRIVATE_SENDER_MARKER",
          body: "PRIVATE_BODY_MARKER",
        }),
      ]);
      const messageId = ownerAfterReveal?.messages?.[0].id;
      expect(messageId).toBeTruthy();
      await expect(reportMangerMessage(database, manger.id, messageId!)).resolves.toBe(messageId);
      await expect(deleteMangerMessage(database, manger.id, messageId!)).resolves.toBe(messageId);
      expect((await getMangerViewData(database, slug, token, revealAt))?.messages).toEqual([]);
      await expect(addMangerMessage(database, {
        mangerId: manger.id,
        senderName: "POST_REVEAL_SENDER",
        body: "This arrives after the reveal",
        decoration: "leaf",
        ipHash: "d".repeat(64),
      })).resolves.toMatch(/^[0-9a-f-]{36}$/);
      expect((await getMangerViewData(database, slug, token, revealAt))?.messages).toEqual([
        expect.objectContaining({ senderName: "POST_REVEAL_SENDER", body: "This arrives after the reveal" }),
      ]);
    } finally {
      await client.close();
    }
  });
});
