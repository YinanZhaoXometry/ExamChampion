/*
 * The review behind 已會 (phase 11 epic 2): a 生字詞 marked 已會 is not the
 * end of it. It comes back on a 默寫 Sheet after three days, then after 7,
 * 14 and 30; a passed review moves it one step along, a failed one makes it
 * 未會 again and the count starts over. Pure — the schedule and the display
 * state; the writes live in the sheet and list actions.
 *
 * The intervals are the coach's default of 2026-12-05, open to the owner's
 * veto (review.test.ts pins them, so a change is a seen decision).
 */

import type { DisplayState } from "./constants";

/** Days until the next review, by how many reviews the word has passed. */
export const REVIEW_INTERVALS_DAYS = [3, 7, 14, 30] as const;

/** What the schedule reads on a 生字詞: a subset of its row. */
export type ReviewFields = {
  state: "not_known" | "known";
  knownAt: Date | null;
  /** How many reviews it has passed since it last became 已會. */
  reviewLevel: number;
  /** When the next review is due; null: nothing scheduled. */
  nextReviewAt: Date | null;
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

/** Marked 已會: it becomes 已會 now, its first review is due in three days. */
export function reviewAfterMarkedKnown(now: Date): ReviewFields {
  return {
    state: "known",
    knownAt: now,
    reviewLevel: 0,
    nextReviewAt: addDays(now, REVIEW_INTERVALS_DAYS[0]),
  };
}

/** Marked 未會, on a Sheet or by hand: 未會, and nothing is scheduled. */
export function reviewAfterNotKnown(): ReviewFields {
  return { state: "not_known", knownAt: null, reviewLevel: 0, nextReviewAt: null };
}

/**
 * A review passed: the count grows and the next one comes later — or
 * nothing, once all four are behind it (穩固).
 */
export function reviewAfterPassed(prev: ReviewFields, now: Date): ReviewFields {
  const reviewLevel = prev.reviewLevel + 1;
  const days = REVIEW_INTERVALS_DAYS[reviewLevel];
  return {
    state: "known",
    knownAt: prev.knownAt ?? now,
    reviewLevel,
    nextReviewAt: days === undefined ? null : addDays(now, days),
  };
}

/**
 * Whether a 默寫 Sheet may take this word to check it. Reads only the state
 * and the due time, so any row shape carrying them can ask.
 */
export function isDueForReview(
  row: Pick<ReviewFields, "state" | "nextReviewAt">,
  now: Date,
): boolean {
  return (
    row.state === "known" &&
    row.nextReviewAt !== null &&
    row.nextReviewAt.getTime() <= now.getTime()
  );
}

/**
 * What the List and the picker call the word. 待複習 is a 已會 word whose
 * review is due; 穩固 is one that passed all four and has nothing scheduled.
 */
export function displayState(row: ReviewFields, now: Date): DisplayState {
  if (row.state !== "known") return "not_known";
  if (row.nextReviewAt === null) {
    return row.reviewLevel >= REVIEW_INTERVALS_DAYS.length ? "settled" : "known";
  }
  return isDueForReview(row, now) ? "due" : "known";
}
