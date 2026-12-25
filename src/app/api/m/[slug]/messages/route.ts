import { z } from "zod";
import { cookies } from "next/headers";
import { getDatabase } from "@/db/client";
import { addMangerMessage, getMangerSummary, getMangerViewData } from "@/lib/manger-service";
import { messageInputSchema } from "@/lib/manger-input";
import { clientIpFromHeaders, hashClientIp } from "@/lib/ip-hash";
import { readJsonBody } from "@/lib/request-body";
import { ownerCookieName } from "@/lib/owner-token";

const paramsSchema = z.object({ slug: z.string().regex(/^[A-Za-z0-9_-]{16}$/) });

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const params = paramsSchema.safeParse(await context.params);
  if (!params.success) return Response.json({ error: "not-found" }, { status: 404 });
  const database = getDatabase();
  if (!database) return Response.json({ error: "database-unavailable" }, { status: 503 });

  const cookieStore = await cookies();
  const token = cookieStore.get(ownerCookieName(params.data.slug))?.value;
  const view = await getMangerViewData(database, params.data.slug, token);
  if (!view) return Response.json({ error: "not-found" }, { status: 404 });
  if (!view.isOwner) return Response.json({ error: "owner-only" }, { status: 403 });
  if (!view.revealed) return Response.json({ error: "sealed" }, { status: 423 });

  return Response.json(
    { messages: view.messages ?? [] },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return Response.json({ error: "invalid-origin" }, { status: 403 });
  }

  const params = paramsSchema.safeParse(await context.params);
  if (!params.success) return Response.json({ error: "not-found" }, { status: 404 });

  const body = await readJsonBody(request, 16_384);
  if (!body.ok) return Response.json({ error: "invalid-request" }, { status: body.status });

  const parsed = messageInputSchema.safeParse(body.value);
  if (!parsed.success) {
    return Response.json({ error: "invalid-message" }, { status: 400 });
  }

  const salt = process.env.IP_HASH_SALT;
  if (!salt || salt.length < 32) {
    return Response.json({ error: "server-not-configured" }, { status: 503 });
  }

  const database = getDatabase();
  if (!database) {
    return Response.json({ error: "database-unavailable" }, { status: 503 });
  }

  const manger = await getMangerSummary(database, params.data.slug);
  if (!manger) return Response.json({ error: "not-found" }, { status: 404 });

  const ipHash = hashClientIp(clientIpFromHeaders(request.headers), salt);
  const id = await addMangerMessage(database, {
    mangerId: manger.id,
    senderName: parsed.data.senderName,
    body: parsed.data.body,
    decoration: parsed.data.decoration,
    ipHash,
  });

  if (!id) return Response.json({ error: "rate-limited" }, { status: 429 });
  return Response.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
