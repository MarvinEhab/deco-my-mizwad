CREATE TYPE "public"."content_locale" AS ENUM('ar', 'en');--> statement-breakpoint
CREATE TYPE "public"."manger_kind" AS ENUM('personal', 'group');--> statement-breakpoint
CREATE TYPE "public"."manger_visibility" AS ENUM('owner', 'public');--> statement-breakpoint
CREATE TABLE "daily_content" (
	"date" date NOT NULL,
	"locale" "content_locale" NOT NULL,
	"text" text NOT NULL,
	"reviewed_by" text,
	CONSTRAINT "daily_content_date_locale_pk" PRIMARY KEY("date","locale")
);
--> statement-breakpoint
CREATE TABLE "mangers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"theme" text DEFAULT 'stable' NOT NULL,
	"owner_hash" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"kind" "manger_kind" DEFAULT 'personal' NOT NULL,
	"occasion" text DEFAULT 'nativity' NOT NULL,
	"reveal_at" timestamp with time zone NOT NULL,
	"visibility" "manger_visibility" DEFAULT 'owner' NOT NULL,
	"user_id" uuid,
	CONSTRAINT "mangers_slug_unique" UNIQUE("slug"),
	CONSTRAINT "mangers_slug_length_check" CHECK (char_length("mangers"."slug") >= 10),
	CONSTRAINT "mangers_title_size_check" CHECK (char_length("mangers"."title") >= 1 AND octet_length("mangers"."title") <= 1600)
);
--> statement-breakpoint
CREATE TABLE "messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"manger_id" uuid NOT NULL,
	"sender_name" text,
	"body" text NOT NULL,
	"decoration" text NOT NULL,
	"ip_hash" text NOT NULL,
	"report_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"promise" text,
	"audio_key" text,
	"audio_seconds" integer,
	"approved_at" timestamp with time zone,
	CONSTRAINT "messages_sender_name_length_check" CHECK ("messages"."sender_name" IS NULL OR octet_length("messages"."sender_name") <= 1600),
	CONSTRAINT "messages_body_size_check" CHECK (char_length("messages"."body") >= 1 AND octet_length("messages"."body") <= 8000),
	CONSTRAINT "messages_report_count_check" CHECK ("messages"."report_count" >= 0),
	CONSTRAINT "messages_audio_seconds_check" CHECK ("messages"."audio_seconds" IS NULL OR "messages"."audio_seconds" BETWEEN 1 AND 60)
);
--> statement-breakpoint
ALTER TABLE "messages" ADD CONSTRAINT "messages_manger_id_mangers_id_fk" FOREIGN KEY ("manger_id") REFERENCES "public"."mangers"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "messages_manger_created_idx" ON "messages" USING btree ("manger_id","created_at");