import { eq, sql } from "drizzle-orm";
import type { PgDatabase } from "drizzle-orm/pg-core";
import type { PgQueryResultHKT } from "drizzle-orm/pg-core/session";
import * as schema from "@/db/schema";
import { mangers, messages } from "@/db/schema";
import { ownerTokenMatches } from "@/lib/owner-token";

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
  decorationSlots: { id: string; type: string }[];
};

export type RevealedMessage = {
  id: string;
  senderName: string | null;
  body: string;
  decoration: string;
  createdAt: Date;
};

export type MangerViewData = {
  manger: MangerSummary;
  isOwner: boolean;
  revealed: boolean;
  messages: RevealedMessage[] | null;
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
  if (!summary) return undefined;
  const decorationSlots = await database
    .select({ id: messages.id, type: messages.decoration })
    .from(messages)
    .where(eq(messages.mangerId, summary.id))
    .orderBy(messages.createdAt);
  return { ...summary, decorationSlots };
}

export async function getMangerViewData<TQueryResult extends PgQueryResultHKT>(
  database: MangerDatabase<TQueryResult>,
  slug: string,
  ownerToken: string | undefined,
  now = new Date(),
): Promise<MangerViewData | undefined> {
  const manger = await getMangerSummary(database, slug);
  if (!manger) return undefined;

  const storedHash = await findMangerOwnerHash(database, slug);
  const isOwner = Boolean(ownerToken && storedHash && ownerTokenMatches(ownerToken, storedHash));
  const revealed = now.getTime() >= manger.revealAt.getTime();

  if (!isOwner || !revealed) {
    return { manger, isOwner, revealed, messages: null };
  }

  const revealedMessages = await database
    .select({
      id: messages.id,
      senderName: messages.senderName,
      body: messages.body,
      decoration: messages.decoration,
      createdAt: messages.createdAt,
    })
    .from(messages)
    .where(eq(messages.mangerId, manger.id))
    .orderBy(messages.createdAt);

  return { manger, isOwner, revealed, messages: revealedMessages };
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

export async function deleteMangerMessage<TQueryResult extends PgQueryResultHKT>(
  database: MangerDatabase<TQueryResult>,
  mangerId: string,
  messageId: string,
) {
  const [deleted] = await database
    .delete(messages)
    .where(sql`${messages.id} = ${messageId}::uuid AND ${messages.mangerId} = ${mangerId}::uuid`)
    .returning({ id: messages.id });
  return deleted?.id;
}

export async function reportMangerMessage<TQueryResult extends PgQueryResultHKT>(
  database: MangerDatabase<TQueryResult>,
  mangerId: string,
  messageId: string,
) {
  const [reported] = await database
    .update(messages)
    .set({ reportCount: sql`${messages.reportCount} + 1` })
    .where(sql`${messages.id} = ${messageId}::uuid AND ${messages.mangerId} = ${mangerId}::uuid`)
    .returning({ id: messages.id });
  return reported?.id;
}
