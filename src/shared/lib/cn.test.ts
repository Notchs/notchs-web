import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { cn } from "./cn";

describe("cn with our own design tokens", () => {
  it("keeps a text size next to a text colour", () => {
    expect(cn("text-caption", "text-muted")).toBe("text-caption text-muted");
  });

  it.each([
    ["rounded-control", "rounded-full"],
    ["rounded-xl", "rounded-card"],
    ["h-control", "h-9"],
    ["h-10", "h-field"],
    ["text-ui", "text-sm"],
    ["text-lg", "text-micro"],
    ["shadow-popover", "shadow-none"],
    ["z-menu", "z-50"],
  ])("lets the later class win: %s, then %s", (first, second) => {
    expect(cn(first, second)).toBe(second);
  });

  // A token missing from cn.ts would be merged wrongly, without any error.
  it("knows every size token in globals.css", () => {
    const css = readFileSync("src/app/globals.css", "utf8");
    const tokens = [
      ...css.matchAll(/^ {2}--(radius|spacing|text|shadow|z-index)-([\w-]+):/gm),
    ].map(([, group, name]) => ({ group, name }));
    const samples: Record<string, [prefix: string, other: string]> = {
      radius: ["rounded", "rounded-full"],
      spacing: ["h", "h-1"],
      text: ["text", "text-sm"],
      shadow: ["shadow", "shadow-none"],
      "z-index": ["z", "z-1"],
    };

    expect(tokens.length).toBeGreaterThan(0);
    for (const { group, name } of tokens) {
      const [prefix, other] = samples[group];
      expect(cn(`${prefix}-${name}`, other)).toBe(other);
    }
  });
});
