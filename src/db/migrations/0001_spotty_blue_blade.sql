CREATE TABLE "print_session_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"session_id" uuid NOT NULL,
	"question_id" uuid NOT NULL,
	"ordinal" integer NOT NULL,
	"result" text,
	"graded_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "print_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"title" text NOT NULL,
	"session_date" date NOT NULL,
	"status" text DEFAULT 'in_progress' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "print_session_items" ADD CONSTRAINT "print_session_items_session_id_print_sessions_id_fk" FOREIGN KEY ("session_id") REFERENCES "public"."print_sessions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "print_session_items" ADD CONSTRAINT "print_session_items_question_id_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."questions"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "print_session_items_session_ordinal_unique" ON "print_session_items" USING btree ("session_id","ordinal");--> statement-breakpoint
CREATE UNIQUE INDEX "print_session_items_session_question_unique" ON "print_session_items" USING btree ("session_id","question_id");--> statement-breakpoint
CREATE INDEX "print_session_items_question_idx" ON "print_session_items" USING btree ("question_id");--> statement-breakpoint
CREATE INDEX "print_sessions_user_created_idx" ON "print_sessions" USING btree ("user_id","created_at");