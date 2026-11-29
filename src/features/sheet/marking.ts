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
