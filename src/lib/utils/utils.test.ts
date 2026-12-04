import { describe, expect, it } from "vitest";
import { formatMoney, cn } from "@/lib/utils";

describe("utils", () => {
  it("formats minor-unit USD amounts", () => {
    expect(formatMoney(1250, "USD", "en-US")).toBe("$12.50");
  });
  it("merges class names", () => {
    expect(cn("px-2", "px-4", false && "hidden")).toBe("px-4");
  });
});
