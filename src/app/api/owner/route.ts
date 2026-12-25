import { z } from "zod";
import { cookies } from "next/headers";
import { getDatabase } from "@/db/client";
import { findMangerOwnerHash } from "@/lib/manger-service";
import { ownerCookieName, ownerTokenMatches } from "@/lib/owner-token";

const ownerClaimSchema = z.object({
  locale: z.enum(["ar", "en"]),
  slug: z.string().regex(/^[A-Za-z0-9_-]{16}$/),
  token: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
});

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return Response.json({ error: "invalid-origin" }, { status: 403 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 512) {
    return Response.json({ error: "invalid-request" }, { status: 413 });
  }

  let json: unknown;
  try {
    const body = await request.text();
    if (Buffer.byteLength(body, "utf8") > 512) {
      return Response.json({ error: "invalid-request" }, { status: 413 });
    }
    json = JSON.parse(body) as unknown;
  } catch {
    return Response.json({ error: "invalid-request" }, { status: 400 });
  }

  const parsed = ownerClaimSchema.safeParse(json);
  if (!parsed.success) {
    return Response.json({ error: "invalid-owner-link" }, { status: 400 });
  }

  const database = getDatabase();
  if (!database) {
    return Response.json({ error: "database-unavailable" }, { status: 503 });
  }

  const storedHash = await findMangerOwnerHash(database, parsed.data.slug);
  if (!storedHash || !ownerTokenMatches(parsed.data.token, storedHash)) {
    return Response.json({ error: "invalid-owner-link" }, { status: 401 });
  }

  const cookieStore = await cookies();
  cookieStore.set(ownerCookieName(parsed.data.slug), parsed.data.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  return Response.json(
    { ok: true },
    { headers: { "cache-control": "no-store" } },
  );
}
