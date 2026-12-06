import { describe, expect, it } from "vitest";

import {
  REVIEW_INTERVALS_DAYS,
  addDays,
  displayState,
  isDueForReview,
  reviewAfterMarkedKnown,
  reviewAfterNotKnown,
  reviewAfterPassed,
  type ReviewFields,
} from "./review";

// Seam: the review behind 已會 (phase 11 issue 03). A word marked 已會 comes
// back on a 默寫 Sheet after 3 days, then 7, 14 and 30; the fourth pass
// settles it. The numbers are the coach's default (spec, 2026-12-05): these
// tests pin them, so a change to them is a seen decision.
const T0 = new Date("2026-12-06T09:00:00Z");
const at = (offsetMs: number) => new Date(T0.getTime() + offsetMs);
const DAY = 24 * 60 * 60 * 1000;

function known(overrides: Partial<ReviewFields> = {}): ReviewFields {
  return {
    state: "known",
    knownAt: T0,
    reviewLevel: 0,
    nextReviewAt: addDays(T0, 3),
    ...overrides,
  };
}

describe("the schedule", () => {
  it("is 3, 7, 14, 30 days, then nothing", () => {
    expect(REVIEW_INTERVALS_DAYS).toEqual([3, 7, 14, 30]);
  });

  it("addDays keeps the hour across a month's end", () => {
    expect(addDays(new Date("2026-12-31T09:00:00Z"), 1).toISOString()).toBe(
      "2027-01-01T09:00:00.000Z",
    );
    expect(addDays(new Date("2028-02-28T09:00:00Z"), 1).toISOString()).toBe(
      "2028-02-29T09:00:00.000Z",
    );
  });
});

describe("reviewAfterMarkedKnown", () => {
  it("makes the word 已會 now, with its first review in three days", () => {
    expect(reviewAfterMarkedKnown(T0)).toEqual({
      state: "known",
      knownAt: T0,
      reviewLevel: 0,
      nextReviewAt: at(3 * DAY),
    });
  });
});

describe("reviewAfterNotKnown", () => {
  it("makes the word 未會 and clears the schedule", () => {
    expect(reviewAfterNotKnown()).toEqual({
      state: "not_known",
      knownAt: null,
      reviewLevel: 0,
      nextReviewAt: null,
    });
  });
});

describe("reviewAfterPassed", () => {
  it("moves a word one review on: the next comes later, the count grows", () => {
    const third = at(3 * DAY);
    expect(reviewAfterPassed(known(), third)).toEqual({
      state: "known",
      knownAt: T0,
      reviewLevel: 1,
      nextReviewAt: at(10 * DAY),
    });
    expect(
      reviewAfterPassed(known({ reviewLevel: 1 }), third).nextReviewAt,
    ).toEqual(at(17 * DAY));
    expect(
      reviewAfterPassed(known({ reviewLevel: 2 }), third).nextReviewAt,
    ).toEqual(at(33 * DAY));
  });

  it("settles a word on its fourth pass: nothing more is scheduled", () => {
    const settled = reviewAfterPassed(known({ reviewLevel: 3 }), at(3 * DAY));
    expect(settled).toEqual({
      state: "known",
      knownAt: T0,
      reviewLevel: 4,
      nextReviewAt: null,
    });
  });

  it("keeps the day the word became 已會", () => {
    const became = at(-30 * DAY);
    const next = reviewAfterPassed(known({ knownAt: became }), T0);
    expect(next.knownAt).toBe(became);
  });
});

describe("isDueForReview", () => {
  it("is false for a 未會 word, whatever its dates say", () => {
    expect(isDueForReview(reviewAfterNotKnown(), T0)).toBe(false);
    expect(
      isDueForReview(
        known({ state: "not_known", nextReviewAt: at(-DAY) }),
        T0,
      ),
    ).toBe(false);
  });

  it("is false before the due time, true from it on", () => {
    expect(isDueForReview(known(), at(3 * DAY - 1))).toBe(false);
    expect(isDueForReview(known(), at(3 * DAY))).toBe(true);
    expect(isDueForReview(known(), at(40 * DAY))).toBe(true);
  });

  it("is false for a word with nothing scheduled", () => {
    expect(isDueForReview(known({ nextReviewAt: null }), at(400 * DAY))).toBe(
      false,
    );
  });
});

describe("displayState", () => {
  it("reads a 未會 word as 未會", () => {
    expect(displayState(reviewAfterNotKnown(), T0)).toBe("not_known");
  });

  it("reads 已會 before the review is due, 待複習 from then on", () => {
    expect(displayState(known(), at(DAY))).toBe("known");
    expect(displayState(known(), at(3 * DAY))).toBe("due");
  });

  it("reads 穩固 only for a word that passed all four reviews", () => {
    const settled = known({ reviewLevel: 4, nextReviewAt: null });
    expect(displayState(settled, at(400 * DAY))).toBe("settled");
    // A 已會 word with nothing scheduled but fewer passes behind it is not
    // 穩固: it shows as 已會.
    expect(
      displayState(known({ reviewLevel: 1, nextReviewAt: null }), at(400 * DAY)),
    ).toBe("known");
  });
});
