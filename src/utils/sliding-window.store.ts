import type { ClientRateLimitInfo, Store } from "express-rate-limit";

type Window = { times: number[]; start: number };

export class SlidingWindowStore implements Store {
  readonly localKeys = true;
  private readonly windows = new Map<string, Window>();
  private readonly cleanup: NodeJS.Timeout;

  constructor(private readonly windowMs: number, private readonly limit: number) {
    this.cleanup = setInterval(() => {
      const cutoff = Date.now() - this.windowMs;
      for (const [key, { times }] of this.windows) {
        if (times[times.length - 1] <= cutoff) this.windows.delete(key);
      }
    }, Math.min(windowMs, 60000)).unref();
  }

  private current(key: string, now: number): Window | undefined {
    const window = this.windows.get(key);
    if (!window) return;
    const cutoff = now - this.windowMs;
    while (window.start < window.times.length && window.times[window.start] <= cutoff) {
      window.start++;
    }
    if (window.start === window.times.length) {
      this.windows.delete(key);
      return;
    }
    if (window.start >= window.times.length / 2) {
      window.times = window.times.slice(window.start);
      window.start = 0;
    }
    return window;
  }

  private info(window: Window): ClientRateLimitInfo {
    return {
      totalHits: window.times.length - window.start,
      resetTime: new Date(window.times[window.start] + this.windowMs),
    };
  }

  increment(key: string): ClientRateLimitInfo {
    const now = Date.now();
    let window = this.current(key, now);
    if (!window) {
      window = { times: [], start: 0 };
      this.windows.set(key, window);
    }
    if (window.times.length - window.start >= this.limit) {
      return { ...this.info(window), totalHits: this.limit + 1 };
    }
    window.times.push(now);
    return this.info(window);
  }

  get(key: string) {
    const window = this.current(key, Date.now());
    return window && this.info(window);
  }

  decrement(key: string) {
    const window = this.current(key, Date.now());
    if (!window) return;
    window.times.pop();
    if (window.start === window.times.length) this.windows.delete(key);
  }

  resetKey(key: string) {
    this.windows.delete(key);
  }

  shutdown() {
    clearInterval(this.cleanup);
    this.windows.clear();
  }
}
