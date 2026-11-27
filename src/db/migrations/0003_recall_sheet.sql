CREATE TYPE "public"."sheet_kind" AS ENUM('copy', 'recall');--> statement-breakpoint
ALTER TABLE "shengzi" ADD COLUMN "hint" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "print_sessions" ADD COLUMN "kind" "sheet_kind" DEFAULT 'copy' NOT NULL;