// Bounded worker queue for a single process. Durable cross-worker coordination is DB-owned.
export class GenerationQueue {
  private running = 0;
  private spent = 0;
  private tasks: { run: () => void; reject: (e: Error) => void }[] = [];
  private pending = new Map<string, Promise<unknown>>();
  constructor(
    private concurrency = 1,
    private maxCalls = 3,
    private maxQueued = 10,
  ) {
    if (concurrency < 1 || maxCalls < 1 || maxQueued < 1)
      throw Error("Invalid queue limits");
  }
  enqueue<T>(key: string, task: () => Promise<T>): Promise<T> {
    const prior = this.pending.get(key);
    if (prior) return prior as Promise<T>;
    if (this.tasks.length >= this.maxQueued)
      return Promise.reject(Error("Queue full"));
    if (this.spent >= this.maxCalls)
      return Promise.reject(Error("Generation budget exhausted"));
    const promise = new Promise<T>((resolve, reject) => {
      this.tasks.push({
        reject,
        run: () => {
          this.running++;
          if (this.spent >= this.maxCalls) {
            reject(Error("Generation budget exhausted"));
            this.finish();
            return;
          }
          this.spent++;
          task()
            .then(resolve, reject)
            .finally(() => this.finish());
        },
      });
    });
    this.pending.set(key, promise);
    promise.finally(() => this.pending.delete(key)).catch(() => {});
    this.drain();
    return promise;
  }
  private finish() {
    this.running--;
    this.drain();
  }
  private drain() {
    while (this.running < this.concurrency && this.tasks.length)
      this.tasks.shift()!.run();
  }
  async prefetch<T>(items: { key: string; task: () => Promise<T> }[]) {
    return Promise.allSettled(
      items.slice(0, 2).map((i) => this.enqueue(i.key, i.task)),
    );
  }
}
export async function retryTransient<T>(
  task: () => Promise<T>,
  isTransient: (e: unknown) => boolean,
  wait = (ms: number) => new Promise((r) => setTimeout(r, ms)),
) {
  for (let n = 0; ; n++) {
    try {
      return await task();
    } catch (e) {
      if (n >= 1 || !isTransient(e)) throw e;
      await wait(250 * (n + 1));
    }
  }
}
