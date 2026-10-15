/** @typedef {import("./quotes.js").Quote} Quote */

/**
 * Pick a random quote for the initial page load.
 * @param {readonly Quote[]} quotes  non-empty
 * @param {() => number} [rng=Math.random]  returns a number in [0, 1)
 * @returns {Quote}
 * @throws {RangeError} if quotes is empty
 */
export function pickRandomQuote(quotes, rng = Math.random) {
  assertNotEmpty(quotes);
  return quotes[Math.floor(rng() * quotes.length)];
}

/**
 * Pick the next quote for "New quote".
 * - quotes.length === 1 → returns quotes[0] (FR-005)
 * - quotes.length >= 2  → returns a quote whose id !== currentId (FR-004)
 * - currentId not found → behaves like pickRandomQuote
 * Single draw, no loop, O(1): it draws an index over the other n − 1 quotes and skips past the
 * current one, so it can never spin while searching for a different quote.
 * @param {readonly Quote[]} quotes  non-empty
 * @param {string | null} currentId
 * @param {() => number} [rng=Math.random]
 * @returns {Quote}
 * @throws {RangeError} if quotes is empty
 */
export function pickNextQuote(quotes, currentId, rng = Math.random) {
  assertNotEmpty(quotes);
  if (quotes.length === 1) {
    return quotes[0];
  }
  const currentIndex = quotes.findIndex((quote) => quote.id === currentId);
  if (currentIndex === -1) {
    return pickRandomQuote(quotes, rng);
  }
  let index = Math.floor(rng() * (quotes.length - 1));
  if (index >= currentIndex) {
    index += 1;
  }
  return quotes[index];
}

/**
 * Return the author to display, or "Unknown" when the quote has none.
 * @param {Quote} quote
 * @returns {string} the trimmed author, or "Unknown" if it is null, missing, or blank
 */
export function displayAuthor(quote) {
  const author = typeof quote.author === "string" ? quote.author.trim() : "";
  return author === "" ? "Unknown" : author;
}

/**
 * @param {readonly Quote[]} quotes
 * @throws {RangeError} if quotes is empty
 */
function assertNotEmpty(quotes) {
  if (quotes.length === 0) {
    throw new RangeError("quotes must not be empty");
  }
}
