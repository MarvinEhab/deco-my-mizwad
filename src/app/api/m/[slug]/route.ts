import { z } from "zod";
import { getDatabase } from "@/db/client";
import { getMangerSummary } from "@/lib/manger-service";

const slugSchema = z.string().regex(/^[A-Za-z0-9_-]{16}$/);

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  void _request;
  const parsed = slugSchema.safeParse((await context.params).slug);
  if (!parsed.success) return Response.json({ error: "not-found" }, { status: 404 });
  const database = getDatabase();
  if (!database) return Response.json({ error: "database-unavailable" }, { status: 503 });
  const manger = await getMangerSummary(database, parsed.data);
  if (!manger) return Response.json({ error: "not-found" }, { status: 404 });
  return Response.json(
    {
      revealAt: manger.revealAt.toISOString(),
      revealed: Date.now() >= manger.revealAt.getTime(),
      messageCount: manger.messageCount,
      decorationSlots: manger.decorationSlots,
    },
    { headers: { "cache-control": "no-store" } },
  );
}
