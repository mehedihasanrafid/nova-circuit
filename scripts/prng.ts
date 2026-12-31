/**
 * Deterministic Mulberry32 PRNG for reproducible seed generation.
 * Default seed: 20261201.
 */
export class SeededRandom {
  private state: number;

  constructor(seed: number = 20261201) {
    this.state = seed >>> 0;
  }

  next(): number {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  int(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  pick<T>(arr: readonly T[]): T {
    return arr[Math.floor(this.next() * arr.length)];
  }

  sample<T>(arr: readonly T[], count: number): T[] {
    const copy = [...arr];
    const out: T[] = [];
    const n = Math.min(count, copy.length);
    for (let i = 0; i < n; i++) {
      const idx = Math.floor(this.next() * copy.length);
      out.push(copy.splice(idx, 1)[0]);
    }
    return out;
  }

  chance(probability: number): boolean {
    return this.next() < probability;
  }
}
