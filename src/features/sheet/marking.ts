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
