/**
 * The RULE-3 application (spec, Implementation Decisions): the pure seam for
 * 完成批改. Tapped items' 生字詞 become not_known, every other session item
 * becomes known. Idempotent by construction — it sets states, never
 * increments — and unknown tapped ids are ignored.
 */
export function applyMarking(
  items: { id: string; text: string }[],
  tappedIds: string[],
): { notKnown: string[]; known: string[] } {
  const tapped = new Set(tappedIds);
  const notKnown: string[] = [];
  const known: string[] = [];
  for (const item of items) {
    if (tapped.has(item.id)) {
      notKnown.push(item.id);
    } else {
      known.push(item.id);
    }
  }
  return { notKnown, known };
}

/**
 * Where the state flip lands (fix/marking-after-text-edit). An item whose
 * Sheet carries its 生字詞's id flips that row by id, so a text edited after
 * printing is still reached; an item without an id — a Sheet made before the
 * fix, or one whose 生字詞 is gone — falls back to the snapshot text within
 * the user's rows, as marking always worked. Partition per RULE-3 (tapped →
 * not_known, the rest → known), then routed.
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
  const { notKnown } = applyMarking(items, tappedIds);
  const tappedSet = new Set(notKnown);
  const targets = {
    notKnownIds: [] as string[],
    knownIds: [] as string[],
    notKnownTexts: [] as string[],
    knownTexts: [] as string[],
  };
  for (const item of items) {
    const tappedItem = tappedSet.has(item.id);
    if (item.shengziId) {
      (tappedItem ? targets.notKnownIds : targets.knownIds).push(item.shengziId);
    } else {
      (tappedItem ? targets.notKnownTexts : targets.knownTexts).push(item.text);
    }
  }
  return targets;
}
