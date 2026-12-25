import { eq, sql } from "drizzle-orm";
import type { PgDatabase } from "drizzle-orm/pg-core";
import type { PgQueryResultHKT } from "drizzle-orm/pg-core/session";
import * as schema from "@/db/schema";
import { mangers, messages } from "@/db/schema";

export type MangerDatabase<TQueryResult extends PgQueryResultHKT> = PgDatabase<
  TQueryResult,
  typeof schema
>;

export type CreateMangerRecord = {
  slug: string;
  title: string;
  theme: string;
  ownerHash: string;
  revealAt: Date;
};

export async function insertManger<TQueryResult extends PgQueryResultHKT>(
  database: MangerDatabase<TQueryResult>,
  record: CreateMangerRecord,
) {
  const [created] = await database
    .insert(mangers)
    .values({ ...record, kind: "personal", occasion: "nativity", visibility: "owner" })
    .returning({ id: mangers.id, slug: mangers.slug });
  return created;
}

export async function findMangerOwnerHash<TQueryResult extends PgQueryResultHKT>(
  database: MangerDatabase<TQueryResult>,
  slug: string,
) {
  const [manger] = await database
    .select({ ownerHash: mangers.ownerHash })
    .from(mangers)
    .where(eq(mangers.slug, slug))
    .limit(1);
  return manger?.ownerHash;
}

export type MangerSummary = {
  id: string;
  slug: string;
  title: string;
  theme: string;
  revealAt: Date;
  messageCount: number;
  decorationTypes: string[];
};

export async function getMangerSummary<TQueryResult extends PgQueryResultHKT>(
  database: MangerDatabase<TQueryResult>,
  slug: string,
): Promise<MangerSummary | undefined> {
  const [summary] = await database
    .select({
      id: mangers.id,
      slug: mangers.slug,
      title: mangers.title,
      theme: mangers.theme,
      revealAt: mangers.revealAt,
      messageCount: sql<number>`count(${messages.id})::int`,
      decorationTypes: sql<string[]>`
        coalesce(
          array_agg(distinct ${messages.decoration}) FILTER (WHERE ${messages.id} IS NOT NULL),
          ARRAY[]::text[]
        )
      `,
    })
    .from(mangers)
    .leftJoin(messages, eq(messages.mangerId, mangers.id))
    .where(eq(mangers.slug, slug))
    .groupBy(mangers.id)
    .limit(1);
  return summary;
}

export async function addMangerMessage<TQueryResult extends PgQueryResultHKT>(
  database: MangerDatabase<TQueryResult>,
  input: {
    mangerId: string;
    senderName: string | null;
    body: string;
    decoration: string;
    ipHash: string;
  },
): Promise<string | null> {
  const [result] = await database
    .select({
      id: sql<string | null>`public.add_manger_message_rate_limited(
        ${input.mangerId}::uuid,
        ${input.senderName},
        ${input.body},
        ${input.decoration},
        ${input.ipHash}
      )`,
    })
    .from(mangers)
    .where(eq(mangers.id, input.mangerId))
    .limit(1);
  return result?.id ?? null;
}
