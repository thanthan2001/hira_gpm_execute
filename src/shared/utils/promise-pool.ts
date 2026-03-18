export async function runWithConcurrency<T>(
  tasks: Array<() => Promise<T>>,
  concurrency: number,
): Promise<Array<PromiseSettledResult<T>>> {
  const results: Array<PromiseSettledResult<T>> = new Array(tasks.length);
  const workerCount = Math.max(1, Math.min(concurrency, tasks.length));
  let taskIndex = 0;

  async function worker(): Promise<void> {
    while (taskIndex < tasks.length) {
      const current = taskIndex;
      taskIndex += 1;

      try {
        const value = await tasks[current]();
        results[current] = { status: "fulfilled", value };
      } catch (error) {
        results[current] = { status: "rejected", reason: error };
      }
    }
  }

  await Promise.all(Array.from({ length: workerCount }, () => worker()));
  return results;
}
