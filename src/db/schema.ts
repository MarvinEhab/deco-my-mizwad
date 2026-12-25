import {
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const mangerKind = pgEnum("manger_kind", ["personal", "group"]);
export const mangerVisibility = pgEnum("manger_visibility", ["owner", "public"]);
export const contentLocale = pgEnum("content_locale", ["ar", "en"]);

export const mangers = pgTable(
  "mangers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    theme: text("theme").notNull().default("stable"),
    ownerHash: text("owner_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    kind: mangerKind("kind").notNull().default("personal"),
    occasion: text("occasion").notNull().default("nativity"),
    revealAt: timestamp("reveal_at", { withTimezone: true }).notNull(),
    visibility: mangerVisibility("visibility").notNull().default("owner"),
    userId: uuid("user_id"),
  },
  (table) => [
    check("mangers_slug_length_check", sql`char_length(${table.slug}) >= 10`),
    check(
      "mangers_title_size_check",
      sql`char_length(${table.title}) >= 1 AND octet_length(${table.title}) <= 1600`,
    ),
  ],
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    mangerId: uuid("manger_id")
      .notNull()
      .references(() => mangers.id, { onDelete: "cascade" }),
    senderName: text("sender_name"),
    body: text("body").notNull(),
    decoration: text("decoration").notNull(),
    ipHash: text("ip_hash").notNull(),
    reportCount: integer("report_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    promise: text("promise"),
    audioKey: text("audio_key"),
    audioSeconds: integer("audio_seconds"),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
  },
  (table) => [
    index("messages_manger_created_idx").on(table.mangerId, table.createdAt),
    check(
      "messages_sender_name_length_check",
      sql`${table.senderName} IS NULL OR octet_length(${table.senderName}) <= 1600`,
    ),
    check(
      "messages_body_size_check",
      sql`char_length(${table.body}) >= 1 AND octet_length(${table.body}) <= 8000`,
    ),
    check("messages_report_count_check", sql`${table.reportCount} >= 0`),
    check(
      "messages_audio_seconds_check",
      sql`${table.audioSeconds} IS NULL OR ${table.audioSeconds} BETWEEN 1 AND 60`,
    ),
  ],
);

export const dailyContent = pgTable(
  "daily_content",
  {
    contentDate: date("date", { mode: "string" }).notNull(),
    locale: contentLocale("locale").notNull(),
    text: text("text").notNull(),
    reviewedBy: text("reviewed_by"),
  },
  (table) => [primaryKey({ columns: [table.contentDate, table.locale] })],
);
