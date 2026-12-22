"use server";

import { revalidatePath } from "next/cache";
import { and, eq, inArray } from "drizzle-orm";

import { db } from "@/db";
import {
  UNAUTHORIZED,
  requireUser,
  type Refused,
  type SignedInUser,
} from "@/features/auth/session";
import { DEFAULT_GRADE } from "@/features/list/constants";
import { vocabGradeFor } from "@/features/list/my-grade";
import { shengzi } from "@/features/list/schema";
import { insertShengziRows } from "@/features/list/writers";
import { getUserSettings } from "@/features/settings";
import { setLookupAutoAdd as writeLookupAutoAdd } from "@/features/settings";

import { newCharacters, parseLookup } from "./lookup";

/**
 * 查字's server actions (phase 13 issue 02; the owner, 2026-12-22). Each is
 * the signed-in user's own (RULE-5): it reads the session first, then reads
 * and writes this user's 生字詞 and settings and nobody else's. A signed-out
 * call answers `unauthorized` and has read and written nothing.
 */

/** One looked-up character as the screen shows it. */
export type LookupChar = {
  char: string;
  /** The List had it before the lookup — as a 生字詞 of its own. */
  inList: boolean;
  /** The lookup, or the add button after it, made it a 生字詞. */
  added: boolean;
};

export type LookupSuccess = {
  ok: true;
  chars: LookupChar[];
  /** What the input held that is not a character, once each. */
  skipped: string[];
};

export type LookupResult =
  | LookupSuccess
  | Refused
  | { ok: false; reason: "empty" | "too_many" };

export type AddLookedUpResult =
  | { ok: true; added: string[] }
  | Refused
  | { ok: false; reason: "invalid" };

export type SetLookupAutoAddResult =
  | { ok: true }
  | Refused
  | { ok: false; reason: "invalid" };

/** The looked-up characters the List already has as 生字詞 of their own. */
async function textsInList(userId: string, chars: string[]): Promise<string[]> {
  const rows = await db
    .select({ text: shengzi.text })
    .from(shengzi)
    .where(and(eq(shengzi.userId, userId), inArray(shengzi.text, chars)));
  return rows.map((row) => row.text);
}

/**
 * The lookup's one read and, when asked, its one write: which characters
 * the List has, and the others filed in — a new character becomes a
 * one-character 生字詞, 未會, under 我的年級 (the old default 小三 without a
 * primary grade set, as the 字庫's dialogs open). A character the List has
 * is left exactly as it is. `if_set` files in only while 自動加入字庫 is on;
 * `always` is the add button, which asks for it by name. The picker
 * (/print) offers 未會 words, so it is told too.
 */
async function fileIntoList(
  user: SignedInUser,
  chars: string[],
  when: "if_set" | "always",
): Promise<{ existing: string[]; added: string[]; attempted: string[] }> {
  const [existing, settings] = await Promise.all([
    textsInList(user.id, chars),
    getUserSettings(user.id),
  ]);
  if (when === "if_set" && !settings.lookupAutoAdd) {
    return { existing, added: [], attempted: [] };
  }
  const attempted = newCharacters(chars, existing);
  const added = await insertShengziRows(
    user.id,
    attempted,
    vocabGradeFor(settings.grade) ?? DEFAULT_GRADE,
  );
  if (added.length > 0) {
    revalidatePath("/list");
    revalidatePath("/print");
  }
  return { existing, added, attempted };
}

/**
 * A character is in the List when the read found it, or when the add went
 * for it and did not land — another request filed it in first, which is the
 * one way an add is skipped.
 */
function toLookupSuccess(
  chars: string[],
  skipped: string[],
  filed: { existing: string[]; added: string[]; attempted: string[] },
): LookupSuccess {
  const had = new Set(filed.existing);
  const now = new Set(filed.added);
  const tried = new Set(filed.attempted);
  return {
    ok: true,
    chars: chars.map((char) => ({
      char,
      inList: had.has(char) || (tried.has(char) && !now.has(char)),
      added: now.has(char),
    })),
    skipped,
  };
}

/**
 * 查詢: the characters of the typed text, in the order typed, each with
 * whether the List has it. While 自動加入字庫 is on, the ones it lacks
 * become 生字詞 here and then (the owner: 「可以默认将这个字加入到我的语文
 * 生词本里」).
 */
export async function lookupChars(input: { text: string }): Promise<LookupResult> {
  const user = await requireUser();
  if (!user) return UNAUTHORIZED;
  const parsed = parseLookup(typeof input.text === "string" ? input.text : "");
  if (!parsed.ok) return parsed;
  return toLookupSuccess(parsed.chars, parsed.skipped, await fileIntoList(user, parsed.chars, "if_set"));
}

/**
 * The button under the results with 自動加入字庫 off: file this lookup's
 * new characters in. Each is checked again here — a client may send
 * anything — and the texts that landed come back.
 */
export async function addLookedUp(input: {
  chars: string[];
}): Promise<AddLookedUpResult> {
  const user = await requireUser();
  if (!user) return UNAUTHORIZED;
  const sent = Array.isArray(input.chars)
    ? input.chars.filter((char): char is string => typeof char === "string")
    : [];
  const parsed = parseLookup(sent.join(""));
  if (!parsed.ok) return { ok: false, reason: "invalid" };
  const { added } = await fileIntoList(user, parsed.chars, "always");
  return { ok: true, added };
}

/** The switch under the input: 自動加入字庫, saved the moment it is flipped. */
export async function setLookupAutoAdd(input: {
  enabled: boolean;
}): Promise<SetLookupAutoAddResult> {
  const user = await requireUser();
  if (!user) return UNAUTHORIZED;
  if (typeof input.enabled !== "boolean") {
    return { ok: false, reason: "invalid" };
  }
  await writeLookupAutoAdd(user.id, input.enabled);
  return { ok: true };
}
