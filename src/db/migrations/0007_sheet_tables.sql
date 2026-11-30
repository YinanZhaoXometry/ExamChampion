-- Phase 6 (math-champion merged in): the Sheet's two tables get the name the
-- glossary uses. `print_sessions` was named after math-champion's table of a
-- Paper worksheet of Mother Questions, which now arrives under that name
-- (0008), so the two no longer share it. A rename keeps every row: nothing
-- is copied, the ids and the 生字詞 links stay as they are. The constraints
-- and the index take the names a fresh install would give them.
ALTER TABLE "print_sessions" RENAME TO "sheets";--> statement-breakpoint
ALTER TABLE "sheets" RENAME CONSTRAINT "print_sessions_pkey" TO "sheets_pkey";--> statement-breakpoint
ALTER TABLE "sheets" RENAME CONSTRAINT "print_sessions_user_id_user_id_fk" TO "sheets_user_id_user_id_fk";--> statement-breakpoint
ALTER TABLE "print_session_items" RENAME TO "sheet_items";--> statement-breakpoint
ALTER TABLE "sheet_items" RENAME CONSTRAINT "print_session_items_pkey" TO "sheet_items_pkey";--> statement-breakpoint
ALTER TABLE "sheet_items" RENAME CONSTRAINT "print_session_items_session_id_print_sessions_id_fk" TO "sheet_items_session_id_sheets_id_fk";--> statement-breakpoint
ALTER TABLE "sheet_items" RENAME CONSTRAINT "print_session_items_shengzi_id_shengzi_id_fk" TO "sheet_items_shengzi_id_shengzi_id_fk";--> statement-breakpoint
ALTER INDEX "print_session_item_index" RENAME TO "sheet_item_index";
