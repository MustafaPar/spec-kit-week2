/**
 * Create an in-memory stand-in for `localStorage`.
 * @param {Record<string, string>} [initial] starting key/value pairs
 * @returns {{ data: Record<string, string>, getItem(key: string): string | null, setItem(key: string, value: string): void }}
 *   `data` is exposed so tests can assert exactly what was stored.
 */
export function createMemoryStorage(initial = {}) {
  const data = { ...initial };
  return {
    data,
    getItem: (key) => (Object.hasOwn(data, key) ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value);
    },
  };
}

/**
 * Create a storage whose reads and/or writes throw, like blocked browser storage.
 * @param {{ onGet?: boolean, onSet?: boolean }} [options] which operations throw
 * @returns {{ getItem(key: string): string | null, setItem(key: string, value: string): void }}
 */
export function createThrowingStorage({ onGet = false, onSet = true } = {}) {
  const fail = () => {
    throw new DOMException("blocked", "SecurityError");
  };
  const memory = createMemoryStorage();
  return {
    getItem: onGet ? fail : memory.getItem,
    setItem: onSet ? fail : memory.setItem,
  };
}

/**
 * Create an rng that returns the given values in order, then keeps repeating the last one.
 * @param {...number} values numbers in [0, 1)
 * @returns {(() => number) & { calls: number }} `calls` counts how often it was invoked
 */
export function sequenceRng(...values) {
  const rng = () => {
    const value = values[Math.min(rng.calls, values.length - 1)];
    rng.calls += 1;
    return value;
  };
  rng.calls = 0;
  return rng;
}

/**
 * Create a deterministic pseudo-random generator (mulberry32).
 * @param {number} seed any 32-bit integer
 * @returns {() => number} numbers in [0, 1)
 */
export function seededRng(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Build a synthetic quote collection with ids `q1..qn` and authors `A1..An`.
 * @param {number} n number of quotes
 * @returns {{ id: string, text: string, author: string }[]}
 */
export function makeQuotes(n) {
  return Array.from({ length: n }, (_, i) => ({
    id: `q${i + 1}`,
    text: `Quote number ${i + 1}`,
    author: `A${i + 1}`,
  }));
}
