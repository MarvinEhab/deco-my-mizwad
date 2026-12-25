import { eq } from "drizzle-orm";
import type { PgDatabase } from "drizzle-orm/pg-core";
import type { PgQueryResultHKT } from "drizzle-orm/pg-core/session";
import * as schema from "@/db/schema";
import { mangers } from "@/db/schema";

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
