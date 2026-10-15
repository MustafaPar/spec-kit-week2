# Module Contract: Quote of the Day Page

The public functions of each ES module. Unit tests target these signatures. Each one carries
JSDoc in the source (Constitution V).

## `src/quotes.js`

```js
/** @typedef {{ id: string, text: string, author?: string | null }} Quote */
export const QUOTES; // readonly Quote[] — the built-in collection (≥ 20 entries)
```

## `src/quote-picker.js` (pure)

```js
/**
 * Pick a random quote for the initial page load.
 * @param {readonly Quote[]} quotes  non-empty
 * @param {() => number} [rng=Math.random]  returns a number in [0, 1)
 * @returns {Quote}
 * @throws {RangeError} if quotes is empty
 */
export function pickRandomQuote(quotes, rng);

/**
 * Pick the next quote for "New quote".
 * - quotes.length === 1 → returns quotes[0] (FR-005)
 * - quotes.length >= 2  → returns a quote whose id !== currentId (FR-004)
 * - currentId not found → behaves like pickRandomQuote
 * Single draw, no loop, O(1).
 * @param {readonly Quote[]} quotes  non-empty
 * @param {string | null} currentId
 * @param {() => number} [rng=Math.random]
 * @returns {Quote}
 * @throws {RangeError} if quotes is empty
 */
export function pickNextQuote(quotes, currentId, rng);

/** @param {Quote} quote @returns {string} author, or "Unknown" if null/blank */
export function displayAuthor(quote);
```

## `src/favorites-store.js`

```js
export const STORAGE_KEY = "qotd.favorites.v1";

/**
 * @param {object} options
 * @param {Pick<Storage, "getItem" | "setItem"> | null} options.storage  null = unavailable
 * @param {ReadonlySet<string>} options.validIds  ids in the current collection
 * @returns {FavoritesStore}
 */
export function createFavoritesStore({ storage, validIds });

/**
 * @typedef {object} FavoritesStore
 * @property {(id: string) => boolean} has
 * @property {(id: string) => boolean} toggle  returns the new favorite state
 * @property {() => boolean} saveFailed        true if storage is null or any getItem/setItem
 *                                             call threw; a malformed stored value does NOT
 *                                             set it (it is just treated as empty)
 */
```

The load and validation rules are in [data-model.md](../data-model.md#favoritesset), and the
stored format is in [storage.md](./storage.md).

## `src/app.js`

```js
/**
 * Wire the page. Called by main.js with real dependencies, and by tests with fakes.
 * @param {object} deps
 * @param {Document} deps.document
 * @param {readonly Quote[]} deps.quotes
 * @param {Pick<Storage, "getItem" | "setItem"> | null} deps.storage
 * @param {() => number} [deps.rng=Math.random]
 */
export function init({ document, quotes, storage, rng });
```

## `src/main.js`

The browser entry point. It gets `localStorage` safely (accessing it can throw, in which case it
passes `null`) and calls `init` with `QUOTES`. It contains no logic of its own.
