CREATE TYPE "public"."session_status" AS ENUM('printed', 'marked');--> statement-breakpoint
CREATE TABLE "print_session_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"item_index" text NOT NULL,
	"text" text NOT NULL,
	"pinyin" text DEFAULT '' NOT NULL,
	"grade" "grade" NOT NULL
);
--> statement-breakpoint
CREATE TABLE "print_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"status" "session_status" DEFAULT 'printed' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"marked_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "print_session_items" ADD CONSTRAINT "print_session_items_session_id_print_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."print_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "print_session_item_index" ON "print_session_items" USING btree ("session_id","item_index");