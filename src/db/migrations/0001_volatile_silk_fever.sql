CREATE TYPE "public"."grade" AS ENUM('p1', 'p2', 'p3', 'p4', 'p5', 'p6');--> statement-breakpoint
CREATE TYPE "public"."entry_state" AS ENUM('not_known', 'known');--> statement-breakpoint
ALTER TABLE "shengzi" ALTER COLUMN "grade" SET DATA TYPE "public"."grade" USING "grade"::"public"."grade";--> statement-breakpoint
ALTER TABLE "shengzi" ALTER COLUMN "state" SET DEFAULT 'not_known'::"public"."entry_state";--> statement-breakpoint
ALTER TABLE "shengzi" ALTER COLUMN "state" SET DATA TYPE "public"."entry_state" USING "state"::"public"."entry_state";