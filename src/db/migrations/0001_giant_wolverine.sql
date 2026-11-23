CREATE TABLE "exam_goals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"date" date NOT NULL,
	"goal_topics" text[] DEFAULT '{}'::text[] NOT NULL,
	"is_recent" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "exam_goals_user_date_idx" ON "exam_goals" USING btree ("user_id","date");--> statement-breakpoint
CREATE UNIQUE INDEX "exam_goals_recent_unique" ON "exam_goals" USING btree ("user_id") WHERE "exam_goals"."is_recent";