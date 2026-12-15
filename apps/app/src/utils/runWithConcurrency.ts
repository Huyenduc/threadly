/**
 * Runs `task` for every item with at most `limit` tasks in flight.
 * Stops picking new items after the first failure and rethrows it.
 */
export async function runWithConcurrency<T>(
  items: readonly T[],
  limit: number,
  task: (item: T) => Promise<unknown>,
): Promise<void> {
  let nextIndex = 0;
  let hasFailed = false;

  const worker = async () => {
    while (!hasFailed && nextIndex < items.length) {
      const item = items[nextIndex];
      nextIndex += 1;

      try {
        await task(item);
      } catch (error) {
        hasFailed = true;
        throw error;
      }
    }
  };

  const workerCount = Math.min(limit, items.length);
  await Promise.all(Array.from({ length: workerCount }, worker));
}
