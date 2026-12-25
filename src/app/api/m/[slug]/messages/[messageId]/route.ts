import { z } from "zod";
import { cookies } from "next/headers";
import { getDatabase } from "@/db/client";
import { deleteMangerMessage, findMangerOwnerHash, getMangerSummary, reportMangerMessage } from "@/lib/manger-service";
import { ownerCookieName, ownerTokenMatches } from "@/lib/owner-token";

const paramsSchema = z.object({
  slug: z.string().regex(/^[A-Za-z0-9_-]{16}$/),
  messageId: z.string().uuid(),
});

async function authorize(request: Request, context: { params: Promise<{ slug: string; messageId: string }> }) {
  const params = paramsSchema.safeParse(await context.params);
  if (!params.success) return { response: Response.json({ error: "not-found" }, { status: 404 }) };
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return { response: Response.json({ error: "invalid-origin" }, { status: 403 }) };
  }
  const database = getDatabase();
  if (!database) return { response: Response.json({ error: "database-unavailable" }, { status: 503 }) };
  const [cookieStore, manger, storedHash] = await Promise.all([
    cookies(),
    getMangerSummary(database, params.data.slug),
    findMangerOwnerHash(database, params.data.slug),
  ]);
  if (!manger) return { response: Response.json({ error: "not-found" }, { status: 404 }) };
  const token = cookieStore.get(ownerCookieName(params.data.slug))?.value;
  if (!token || !storedHash || !ownerTokenMatches(token, storedHash)) {
    return { response: Response.json({ error: "owner-only" }, { status: 403 }) };
  }
  if (Date.now() < manger.revealAt.getTime()) {
    return { response: Response.json({ error: "sealed" }, { status: 423 }) };
  }
  return { database, manger, params: params.data };
}

export async function DELETE(request: Request, context: { params: Promise<{ slug: string; messageId: string }> }) {
  const authorized = await authorize(request, context);
  if ("response" in authorized) return authorized.response;
  const deleted = await deleteMangerMessage(authorized.database, authorized.manger.id, authorized.params.messageId);
  if (!deleted) return Response.json({ error: "not-found" }, { status: 404 });
  return Response.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}

export async function POST(request: Request, context: { params: Promise<{ slug: string; messageId: string }> }) {
  const authorized = await authorize(request, context);
  if ("response" in authorized) return authorized.response;
  const reported = await reportMangerMessage(authorized.database, authorized.manger.id, authorized.params.messageId);
  if (!reported) return Response.json({ error: "not-found" }, { status: 404 });
  return Response.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
