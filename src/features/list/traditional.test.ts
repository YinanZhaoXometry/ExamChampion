import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { describe, expect, it } from "vitest";

import { toTraditional } from "./traditional";

// Seam: the List's one way in (phase 14; the owner, 2026-12-22: 「我加入字库
// 的永远都是繁体字，以及展示给用户的也是繁体字」). Pure: OpenCC's
// dictionaries, nothing else — words against single characters, Simplified
// against Traditional, and the mix.

describe("toTraditional: Simplified in, Traditional out", () => {
  it("converts a Simplified word, read as a word", () => {
    expect(toTraditional("头发")).toBe("頭髮");
    expect(toTraditional("发展")).toBe("發展");
    expect(toTraditional("干净")).toBe("乾淨");
    expect(toTraditional("干部")).toBe("幹部");
    expect(toTraditional("后来")).toBe("後來");
    expect(toTraditional("周末")).toBe("週末");
    expect(toTraditional("一只")).toBe("一隻");
    expect(toTraditional("以后")).toBe("以後");
    expect(toTraditional("什么")).toBe("什麼");
    expect(toTraditional("里面")).toBe("裏面");
  });

  it("converts a Simplified character on its own", () => {
    expect(toTraditional("妈")).toBe("媽");
    expect(toTraditional("发")).toBe("發");
    expect(toTraditional("书")).toBe("書");
    expect(toTraditional("后")).toBe("後");
    expect(toTraditional("里")).toBe("裏");
    expect(toTraditional("云")).toBe("雲");
    expect(toTraditional("几")).toBe("幾");
    expect(toTraditional("听")).toBe("聽");
  });

  it("writes the Hong Kong form — the one HK school textbooks print", () => {
    expect(toTraditional("卫")).toBe("衞");
    expect(toTraditional("床")).toBe("牀");
    expect(toTraditional("群")).toBe("羣");
    expect(toTraditional("峰")).toBe("峯");
    expect(toTraditional("面条")).toBe("麪條");
    expect(toTraditional("温习")).toBe("温習");
  });

  it("reads a whole line, Traditional and all, as typed", () => {
    expect(toTraditional("我爱香港")).toBe("我愛香港");
    expect(toTraditional("妈走跑")).toBe("媽走跑");
    expect(toTraditional("聪明 的 孩子")).toBe("聰明 的 孩子");
  });
});

describe("toTraditional: Traditional is kept exactly as typed", () => {
  it("leaves a Traditional word alone, owner's forms included", () => {
    for (const text of ["我愛你", "媽媽", "聰明", "裡面", "著名", "看著", "線", "麵", "麪", "裏", "着", "牀"]) {
      expect(toTraditional(text)).toBe(text);
    }
  });

  it("does not normalise Traditional to anyone's standard", () => {
    expect(toTraditional("衛生")).toBe("衛生");
    expect(toTraditional("溫習")).toBe("溫習");
    expect(toTraditional("兌")).toBe("兌");
    expect(toTraditional("說")).toBe("說");
    expect(toTraditional("羣眾")).toBe("羣眾");
  });

  it("keeps a Traditional word whose last character is also a Simplified glyph", () => {
    expect(toTraditional("長征")).toBe("長征");
    expect(toTraditional("東涌")).toBe("東涌");
    expect(toTraditional("批准")).toBe("批准");
    expect(toTraditional("周圍")).toBe("周圍");
    expect(toTraditional("僱員")).toBe("僱員");
    expect(toTraditional("佔領")).toBe("佔領");
  });

  it("keeps a character Hong Kong writes as itself, alone or in a word", () => {
    for (const char of "岩准斗征涌划游杰朴涂范伙余凶虱雇霉郁辟占") {
      expect(toTraditional(char)).toBe(char);
    }
    expect(toTraditional("攀岩")).toBe("攀岩");
    expect(toTraditional("北斗")).toBe("北斗");
    expect(toTraditional("占卜")).toBe("占卜");
    expect(toTraditional("游泳")).toBe("游泳");
    expect(toTraditional("划船")).toBe("划船");
    expect(toTraditional("小丑")).toBe("小丑");
    expect(toTraditional("周先生")).toBe("周先生");
  });
});

describe("toTraditional: Simplified and Traditional mixed", () => {
  it("converts the Simplified and keeps every Traditional character", () => {
    expect(toTraditional("爱媽")).toBe("愛媽");
    expect(toTraditional("听媽媽")).toBe("聽媽媽");
    expect(toTraditional("岩妈")).toBe("岩媽");
    expect(toTraditional("爱說")).toBe("愛說");
    expect(toTraditional("书書")).toBe("書書");
  });

  it("reads a word for the word it is, whoever typed its neighbours", () => {
    expect(toTraditional("妈走媽头发")).toBe("媽走媽頭髮");
  });
});

describe("toTraditional: what is not Chinese", () => {
  it("passes letters, digits, punctuation, spaces and emoji through", () => {
    for (const text of ["abc 123，。", "", "   ", "A1", "？", "😀", "x"]) {
      expect(toTraditional(text)).toBe(text);
    }
    expect(toTraditional("hello 世界")).toBe("hello 世界");
    expect(toTraditional(" 书 ")).toBe(" 書 ");
  });
});

describe("toTraditional: converting twice is converting once", () => {
  it("is idempotent", () => {
    for (const text of ["头发", "书書", "爱媽", "聰明", "里面", "周末", "妈走媽头发", "長征"]) {
      const once = toTraditional(text);
      expect(toTraditional(once)).toBe(once);
    }
  });
});

/**
 * The dictionaries are about a megabyte: the converter runs on the server
 * only, so no client component may import it, the entry seams that carry
 * it, or opencc-js — directly or through another file. (parseTokens, which
 * the paste dialog's word count reads, is on its own for this reason.)
 */
describe("the converter stays on the server (phase 14)", () => {
  const SRC = join(process.cwd(), "src");
  /** The converter, and the seams that carry it. */
  const CARRIERS = new Set([
    "features/list/traditional.ts",
    "features/list/entries.ts",
    "features/lookup/lookup.ts",
  ]);

  function sourceFiles(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) return sourceFiles(path);
      return /\.(ts|tsx)$/.test(name) && !/\.test\.ts$/.test(name) ? [path] : [];
    });
  }

  function specifiers(text: string): string[] {
    return [...text.matchAll(/from\s+["']([^"']+)["']|import\s*\(\s*["']([^"']+)["']\s*\)/g)].map(
      (match) => match[1] ?? match[2] ?? "",
    );
  }

  /** A relative or `@/` specifier, resolved to a file under src; a package is null. */
  function resolveFrom(file: string, specifier: string): string | null {
    const base = specifier.startsWith("@/")
      ? join(SRC, specifier.slice(2))
      : specifier.startsWith(".")
        ? join(dirname(file), specifier)
        : null;
    if (base === null) return null;
    for (const extension of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
      const candidate = base + extension;
      if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
    }
    return null;
  }

  /**
   * Every file a client component reaches through its imports. A "use
   * server" file is a wall: Next keeps its body, and what it imports, on the
   * server.
   */
  function reachesFrom(client: string): Set<string> {
    const seen = new Set<string>([client]);
    const queue = [client];
    while (queue.length > 0) {
      const file = queue.pop()!;
      for (const specifier of specifiers(readFileSync(file, "utf8"))) {
        const target = resolveFrom(file, specifier);
        if (target === null || seen.has(target)) continue;
        seen.add(target);
        if (!readFileSync(target, "utf8").startsWith('"use server"')) queue.push(target);
      }
    }
    return seen;
  }

  it("no client component reaches the converter, directly or through another file", () => {
    const offenders: string[] = [];
    for (const file of sourceFiles(SRC)) {
      const text = readFileSync(file, "utf8");
      if (!text.startsWith('"use client"')) continue;
      const reached = [...reachesFrom(file)].map((path) => relative(SRC, path));
      for (const carrier of CARRIERS) {
        if (reached.includes(carrier)) offenders.push(`${relative(SRC, file)} reaches ${carrier}`);
      }
      for (const specifier of specifiers(text)) {
        if (specifier.startsWith("opencc-js")) offenders.push(`${relative(SRC, file)} imports ${specifier}`);
      }
    }
    expect(offenders).toEqual([]);
  });

  it("parseTokens' file imports nothing, and the converter is not a client file", () => {
    const tokens = readFileSync(join(SRC, "features/list/tokens.ts"), "utf8");
    expect(specifiers(tokens)).toEqual([]);
    const converter = readFileSync(join(SRC, "features/list/traditional.ts"), "utf8");
    expect(converter.startsWith('"use client"')).toBe(false);
  });
});
