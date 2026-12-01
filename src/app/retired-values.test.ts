import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Seam: the source tree itself (phase 7 issue 04; stage-3 initiative, Done
 * when: "no file under src contains #2563eb or Math Champion"). The design
 * retired these values (ux-app-shell DESIGN.md, Colors and Do's and Don'ts);
 * this reads every source file, so they stay retired.
 */
const SRC = join(process.cwd(), "src");

/** A retired value and what the design replaced it with. */
const RETIRED: ReadonlyArray<[value: string, replacedBy: string]> = [
  ["#2563eb", "the primary indigo #4f46e5 (math-champion's second accent)"],
  ["#1d4ed8", "the primary hover #4338ca"],
  ["Math Champion", "Exam Champion (the app's one name)"],
  ["#16a34a", "the success text #166534"],
  ["#dc2626", "the danger #b91c1c"],
  ["#fecaca", "the danger background #fef2f2"],
  ["#fef9c3", "the warning background #fef3c7"],
  ["#854d0e", "the warning text #92400e"],
];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      return sourceFiles(path);
    }
    return /\.(ts|tsx|css)$/.test(name) && !/\.test\.ts$/.test(name) ? [path] : [];
  });
}

describe("retired values stay retired (phase 7)", () => {
  it("no source file under src carries one", () => {
    const offenders: string[] = [];
    for (const file of sourceFiles(SRC)) {
      const text = readFileSync(file, "utf8");
      for (const [value, replacedBy] of RETIRED) {
        if (text.includes(value)) {
          offenders.push(`${relative(SRC, file)} still has ${value}; the design has ${replacedBy}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });
});
