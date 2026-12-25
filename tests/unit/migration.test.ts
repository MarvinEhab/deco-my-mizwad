import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { describe, expect, it } from "vitest";

describe("initial PostgreSQL migration", () => {
  it("creates the MVP and planned-release schema with constraints and cascade delete", async () => {
    const migration = await readFile(
      join(process.cwd(), "src/db/migrations/0000_foundation.sql"),
      "utf8",
    );
    const db = await PGlite.create();

    try {
      await db.exec(migration);
      const columns = await db.query<{ column_name: string }>(
        "SELECT column_name FROM information_schema.columns WHERE table_name = 'messages'",
      );
      expect(columns.rows.map((row) => row.column_name)).toEqual(
        expect.arrayContaining([
          "sender_name",
          "body",
          "decoration",
          "ip_hash",
          "promise",
          "audio_key",
          "audio_seconds",
          "approved_at",
        ]),
      );
      const mangerColumns = await db.query<{ column_name: string }>(
        "SELECT column_name FROM information_schema.columns WHERE table_name = 'mangers'",
      );
      expect(mangerColumns.rows.map((row) => row.column_name)).toEqual(
        expect.arrayContaining([
          "kind",
          "occasion",
          "reveal_at",
          "visibility",
          "user_id",
        ]),
      );
      const dailyColumns = await db.query<{ column_name: string }>(
        "SELECT column_name FROM information_schema.columns WHERE table_name = 'daily_content'",
      );
      expect(dailyColumns.rows.map((row) => row.column_name)).toEqual(
        expect.arrayContaining(["date", "locale", "text", "reviewed_by"]),
      );

      const manger = await db.query<{ id: string }>(
        `INSERT INTO mangers (slug, title, owner_hash, reveal_at)
         VALUES ('abcdefghij12', 'A manger', 'owner-hash', '2027-01-06T22:00:00Z')
         RETURNING id`,
      );
      await db.query(
        `INSERT INTO messages (manger_id, body, decoration, ip_hash)
         VALUES ($1, 'Peace 🕊️', 'dove', 'ip-hash')`,
        [manger.rows[0].id],
      );
      await db.query("DELETE FROM mangers WHERE id = $1", [manger.rows[0].id]);
      const remaining = await db.query<{ count: string }>(
        "SELECT count(*)::text AS count FROM messages",
      );
      expect(remaining.rows[0].count).toBe("0");
    } finally {
      await db.close();
    }
  });
});
