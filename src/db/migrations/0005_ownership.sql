DROP INDEX "shengzi_text_unique";--> statement-breakpoint
ALTER TABLE "shengzi" ADD COLUMN "user_id" text;--> statement-breakpoint
ALTER TABLE "print_sessions" ADD COLUMN "user_id" text;--> statement-breakpoint
ALTER TABLE "shengzi" ADD CONSTRAINT "shengzi_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "print_sessions" ADD CONSTRAINT "print_sessions_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "shengzi_user_text_unique" ON "shengzi" USING btree ("user_id","text");