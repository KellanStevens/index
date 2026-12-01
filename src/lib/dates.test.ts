import { describe, expect, test } from "bun:test";
import { splitDateRange, toDatetime } from "./dates";

describe("toDatetime", () => {
  test("a month and year becomes a year-month", () => {
    expect(toDatetime("Jan 2026")).toBe("2026-01");
    expect(toDatetime("Dec 2025")).toBe("2025-12");
  });

  test("a year stays a year", () => {
    expect(toDatetime("2021")).toBe("2021");
  });

  test("anything else has no datetime", () => {
    expect(toDatetime("Present")).toBeUndefined();
    expect(toDatetime("Foo 2021")).toBeUndefined();
  });
});

describe("splitDateRange", () => {
  test("splits a range into its two ends", () => {
    expect(splitDateRange("Mar 2024 - Present")).toEqual([
      { label: "Mar 2024", datetime: "2024-03" },
      { label: "Present", datetime: undefined },
    ]);
  });
});
