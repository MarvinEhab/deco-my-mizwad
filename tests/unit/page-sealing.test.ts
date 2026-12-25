import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as schema from "../../src/db/schema";
import { GET as getMessageResponse } from "../../src/app/api/m/[slug]/messages/route";
import { GET as getPublicSummaryResponse } from "../../src/app/api/m/[slug]/route";
import MangerPage from "../../src/app/[locale]/m/[slug]/page";
import { addMangerMessage, insertManger } from "../../src/lib/manger-service";
import { createOwnerToken, hashOwnerToken, ownerCookieName } from "../../src/lib/owner-token";

const state = vi.hoisted(() => ({ database: undefined as never, token: "" }));

vi.mock("@/db/client", () => ({ getDatabase: () => state.database }));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => name.startsWith("mizwad_owner_") ? { value: state.token } : undefined }),
}));
vi.mock("next-intl/server", () => ({
  getTranslations: async () => (key: string) => key,
}));

afterEach(() => {
  state.database = undefined as never;
  state.token = "";
});

describe("sealed page and HTTP payloads", () => {
  it("keeps message names and text out of pre-reveal responses and page payloads", async () => {
    const client = await PGlite.create();
    const slug = "pageSealingSlug1";
    const ownerToken = createOwnerToken();
    const revealAt = new Date("2027-01-06T22:00:00.000Z");
    try {
      const migration = await readFile(join(process.cwd(), "src/db/migrations/0000_foundation.sql"), "utf8");
      await client.exec(migration);
      await client.exec(await readFile(join(process.cwd(), "src/db/migrations/0001_rate_limit_messages.sql"), "utf8"));
      const database = drizzle(client, { schema });
      state.database = database as never;
      const manger = await insertManger(database, {
        slug,
        title: "Payload test manger",
        theme: "stable",
        ownerHash: hashOwnerToken(ownerToken),
        revealAt,
      });
      await addMangerMessage(database, {
        mangerId: manger.id,
        senderName: "PRIVATE_NAME_MARKER",
        body: "PRIVATE_TEXT_MARKER",
        decoration: "dove",
        ipHash: "e".repeat(64),
      });

      state.token = ownerToken;
      const ownerResponse = await getMessageResponse(new Request(`http://localhost/api/m/${slug}/messages`), {
        params: Promise.resolve({ slug }),
      });
      expect(ownerResponse.status).toBe(423);
      expect(await ownerResponse.text()).not.toContain("PRIVATE_NAME_MARKER");
      expect(await getPublicSummaryResponse(new Request(`http://localhost/api/m/${slug}`), {
        params: Promise.resolve({ slug }),
      }).then((response) => response.text())).not.toContain("PRIVATE_TEXT_MARKER");

      const page = await MangerPage({ params: Promise.resolve({ slug }) });
      expect(JSON.stringify(page)).not.toContain("PRIVATE_NAME_MARKER");
      expect(JSON.stringify(page)).not.toContain("PRIVATE_TEXT_MARKER");

      state.token = createOwnerToken();
      const nonOwnerResponse = await getMessageResponse(new Request(`http://localhost/api/m/${slug}/messages`), {
        params: Promise.resolve({ slug }),
      });
      expect(nonOwnerResponse.status).toBe(403);
      expect(await nonOwnerResponse.text()).not.toContain("PRIVATE_NAME_MARKER");
      const nonOwnerPage = await MangerPage({ params: Promise.resolve({ slug }) });
      expect(JSON.stringify(nonOwnerPage)).not.toContain("PRIVATE_NAME_MARKER");
      expect(JSON.stringify(nonOwnerPage)).not.toContain("PRIVATE_TEXT_MARKER");
      expect(ownerCookieName(slug)).toMatch(/^mizwad_owner_/);
    } finally {
      await client.close();
    }
  });
});
