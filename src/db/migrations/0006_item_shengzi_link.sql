ALTER TABLE "print_session_items" ADD COLUMN "shengzi_id" uuid;--> statement-breakpoint
ALTER TABLE "print_session_items" ADD CONSTRAINT "print_session_items_shengzi_id_shengzi_id_fk" FOREIGN KEY ("shengzi_id") REFERENCES "public"."shengzi"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
-- The one-time backfill (fix/marking-after-text-edit): items made before the
-- fix carry only the snapshot text, so their 生字詞 is found once by the user
-- and the text — unambiguous since the text is unique within a user. A
-- session without a user (unclaimed stage-1 rows) matches nothing and stays
-- unlinked; claim:legacy backfills those when it claims the session. Items
-- whose text was already edited stay unlinked: the snapshot no longer names
-- any row, and nothing can recover the link.
UPDATE "print_session_items" SET "shengzi_id" = s."id"
FROM "shengzi" s, "print_sessions" ps
WHERE "print_session_items"."session_id" = ps."id"
  AND s."user_id" = ps."user_id"
  AND s."text" = "print_session_items"."text";
