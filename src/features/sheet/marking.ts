import {
  isDueForReview,
  reviewAfterMarkedKnown,
  reviewAfterNotKnown,
  reviewAfterPassed,
  type ReviewFields,
} from "@/features/list/review";

/**
 * The RULE-3 application (spec, Implementation Decisions): the pure seam for
 * 完成批改. Tapped items' 生字詞 become not_known, every other session item
 * becomes known. Idempotent by construction — it sets states, never
 * increments — and unknown tapped ids are ignored.
 *
 * Where the flip lands (fix/marking-after-text-edit): an item whose Sheet
 * carries its 生字詞's id flips that row by id, so a text edited after
 * printing is still reached; an item without an id — a Sheet made before the
 * fix, or one whose 生字詞 is gone — falls back to the snapshot text within
 * the user's rows, as marking always worked. The four buckets are the whole
 * Sheet: every item lands in exactly one, so their lengths count it.
 */
export function markingTargets(
  items: { id: string; text: string; shengziId: string | null }[],
  tappedIds: string[],
): {
  notKnownIds: string[];
  knownIds: string[];
  notKnownTexts: string[];
  knownTexts: string[];
} {
  const tapped = new Set(tappedIds);
  const targets = {
    notKnownIds: [] as string[],
    knownIds: [] as string[],
    notKnownTexts: [] as string[],
    knownTexts: [] as string[],
  };
  for (const item of items) {
    const tappedItem = tapped.has(item.id);
    if (item.shengziId) {
      (tappedItem ? targets.notKnownIds : targets.knownIds).push(item.shengziId);
    } else {
      (tappedItem ? targets.notKnownTexts : targets.knownTexts).push(item.text);
    }
  }
  return targets;
}

/**
 * What one word's review becomes under marking (phase 11). A tapped word —
 * the child got it wrong — is 未會 and its schedule cleared, whatever it was
 * and whatever the Sheet's kind. An untapped word that was 未會 is marked 已會:
 * its first review is due in three days. An untapped word that was 已會
 * passes one review only on a recall Sheet and only when that review is due
 * — a review is written from memory, once: on a copy Sheet (a word left over
 * from an overlapping Batch) or before its due time (passed on another open
 * Sheet) the word is handed back as it is, and the action writes nothing.
 * Not idempotent by itself — a second run would move a reviewed word along
 * again — so the action refuses a Sheet that is already marked.
 */
export function nextReviewState(
  prev: ReviewFields,
  tapped: boolean,
  now: Date,
  kind: "copy" | "recall",
): ReviewFields {
  if (tapped) return reviewAfterNotKnown();
  if (prev.state === "known") {
    return kind === "recall" && isDueForReview(prev, now)
      ? reviewAfterPassed(prev, now)
      : prev;
  }
  return reviewAfterMarkedKnown(now);
}
