import { describe, expect, it } from "vitest";
import { runWithConcurrency } from "./runWithConcurrency";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe("runWithConcurrency", () => {
  it("runs every item without exceeding the limit", async () => {
    let running = 0;
    let maxRunning = 0;
    const done: number[] = [];

    await runWithConcurrency([1, 2, 3, 4, 5], 2, async (item) => {
      running += 1;
      maxRunning = Math.max(maxRunning, running);
      await wait(5);
      done.push(item);
      running -= 1;
    });

    expect(maxRunning).toBe(2);
    expect(done.sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it("rejects and stops picking new items after a failure", async () => {
    const started: number[] = [];

    await expect(
      runWithConcurrency([1, 2, 3, 4], 1, async (item) => {
        started.push(item);
        if (item === 2) {
          throw new Error("boom");
        }
      }),
    ).rejects.toThrow("boom");

    expect(started).toEqual([1, 2]);
  });

  it("does nothing for an empty list", async () => {
    await expect(
      runWithConcurrency([], 3, async () => undefined),
    ).resolves.toBeUndefined();
  });
});
