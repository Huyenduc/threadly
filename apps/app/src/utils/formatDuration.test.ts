import { describe, expect, it } from "vitest";
import { formatDuration } from "./formatDuration";

describe("formatDuration", () => {
  it.each([null, 0])("returns null when duration is %s", (duration) => {
    expect(formatDuration(duration)).toBeNull();
  });

  it("formats a duration shorter than one minute", () => {
    expect(formatDuration(9_000)).toBe("0:09");
  });

  it("formats minutes and pads seconds", () => {
    expect(formatDuration(61_000)).toBe("1:01");
  });

  it("discards partial seconds", () => {
    expect(formatDuration(61_999)).toBe("1:01");
  });

  it("keeps counting minutes for durations longer than one hour", () => {
    expect(formatDuration(3_661_000)).toBe("61:01");
  });
});
