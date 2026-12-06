ALTER TABLE "shengzi" ADD COLUMN "known_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "shengzi" ADD COLUMN "review_level" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "shengzi" ADD COLUMN "next_review_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "shengzi" ADD COLUMN "pinyin" text DEFAULT '' NOT NULL;--> statement-breakpoint
-- Phase 11: a 生字詞 that is 已會 already gets a first review three days
-- after it was last touched (updated_at is the closest record of when it
-- was marked).
UPDATE "shengzi" SET "known_at" = "updated_at", "next_review_at" = "updated_at" + interval '3 days' WHERE "state" = 'known';