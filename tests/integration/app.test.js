import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { loadPage } from "../helpers/dom.js";
import {
  createMemoryStorage,
  createThrowingStorage,
  makeQuotes,
  sequenceRng,
} from "../helpers/fakes.js";
import { QUOTES } from "../../src/quotes.js";

describe("US1: initial quote", () => {
  test("renders the randomly chosen quote and its author", async () => {
    const quotes = makeQuotes(3);
    const { el } = await loadPage({ quotes, rng: sequenceRng(0.5) });
    assert.equal(el("quote-text").textContent, quotes[1].text);
    assert.equal(el("quote-author").textContent, "— A2");
  });

  test("shows exactly one quote", async () => {
    const { document } = await loadPage({ quotes: makeQuotes(3), rng: sequenceRng(0) });
    assert.equal(document.querySelectorAll("blockquote").length, 1);
  });

  test('shows "Unknown" when the quote has no author', async () => {
    const quotes = [{ id: "anon", text: "Measure twice, cut once.", author: null }];
    const { el } = await loadPage({ quotes, rng: sequenceRng(0) });
    assert.equal(el("quote-author").textContent, "— Unknown");
  });

  test("renders a quote from the built-in collection", async () => {
    const { el } = await loadPage({ quotes: QUOTES });
    const texts = QUOTES.map((quote) => quote.text);
    assert.ok(texts.includes(el("quote-text").textContent));
  });
});

describe("US2: New quote", () => {
  test("replaces the quote with a different one, never repeating consecutively", async () => {
    const { el } = await loadPage({ quotes: makeQuotes(3) });
    let previous = el("quote-text").textContent;
    for (let press = 0; press < 20; press += 1) {
      el("new-quote").click();
      const current = el("quote-text").textContent;
      assert.notEqual(current, previous, `repeat at press ${press}`);
      previous = current;
    }
  });

  test("updates the author together with the text", async () => {
    const quotes = makeQuotes(2);
    const { el } = await loadPage({ quotes, rng: sequenceRng(0) });
    el("new-quote").click();
    assert.equal(el("quote-text").textContent, quotes[1].text);
    assert.equal(el("quote-author").textContent, "— A2");
  });

  test("is a native button, so keyboard activation works (FR-011)", async () => {
    const { el } = await loadPage({ quotes: makeQuotes(2) });
    const button = el("new-quote");
    assert.equal(button.tagName, "BUTTON");
    assert.equal(button.getAttribute("type"), "button");
    assert.equal(button.textContent.trim(), "New quote");
  });

  test("one-quote collection: 100 presses stay fast, enabled, and on the same quote (FR-005, SC-004)", async () => {
    const quotes = makeQuotes(1);
    const { el } = await loadPage({ quotes });
    for (let press = 0; press < 100; press += 1) {
      const start = performance.now();
      el("new-quote").click();
      const elapsed = performance.now() - start;
      assert.ok(elapsed < 500, `press ${press} took ${elapsed}ms`);
      assert.equal(el("quote-text").textContent, quotes[0].text);
      assert.equal(el("new-quote").disabled, false);
    }
  });
});

/** @param {(id: string) => HTMLElement} el */
function favoriteState(el) {
  const toggle = el("favorite-toggle");
  return { pressed: toggle.getAttribute("aria-pressed"), label: toggle.getAttribute("aria-label") };
}

const FAVORITED = { pressed: "true", label: "Remove from favorites" };
const NOT_FAVORITED = { pressed: "false", label: "Add to favorites" };

describe("US3: favorite toggle and persistence", () => {
  test("toggles on and off with matching aria-pressed and label (FR-007, FR-011)", async () => {
    const { el } = await loadPage({ quotes: makeQuotes(3) });
    assert.deepEqual(favoriteState(el), NOT_FAVORITED);
    el("favorite-toggle").click();
    assert.deepEqual(favoriteState(el), FAVORITED);
    el("favorite-toggle").click();
    assert.deepEqual(favoriteState(el), NOT_FAVORITED);
  });

  test("a favorite is still favorited after a reload (FR-008, SC-005)", async () => {
    const quotes = makeQuotes(3);
    const storage = createMemoryStorage();
    const first = await loadPage({ quotes, storage, rng: sequenceRng(0.5) });
    first.el("favorite-toggle").click();

    const reloaded = await loadPage({ quotes, storage, rng: sequenceRng(0.5) });
    assert.equal(reloaded.el("quote-text").textContent, quotes[1].text);
    assert.deepEqual(favoriteState(reloaded.el), FAVORITED);
  });

  test("an unfavorited quote stays unfavorited after a reload", async () => {
    const quotes = makeQuotes(3);
    const storage = createMemoryStorage();
    const first = await loadPage({ quotes, storage, rng: sequenceRng(0) });
    first.el("favorite-toggle").click();
    first.el("favorite-toggle").click();

    const reloaded = await loadPage({ quotes, storage, rng: sequenceRng(0) });
    assert.deepEqual(favoriteState(reloaded.el), NOT_FAVORITED);
  });

  test("a favorited quote shows as favorited when it comes back via New quote", async () => {
    const { el } = await loadPage({ quotes: makeQuotes(2), rng: sequenceRng(0) });
    el("favorite-toggle").click();
    el("new-quote").click();
    assert.deepEqual(favoriteState(el), NOT_FAVORITED);
    el("new-quote").click();
    assert.deepEqual(favoriteState(el), FAVORITED);
  });

  test("one-quote collection: New quote keeps the favorited state", async () => {
    const { el } = await loadPage({ quotes: makeQuotes(1) });
    el("favorite-toggle").click();
    el("new-quote").click();
    assert.deepEqual(favoriteState(el), FAVORITED);
  });
});

describe("US3: storage notice (FR-010)", () => {
  test("hidden when storage works", async () => {
    const { el } = await loadPage({ quotes: makeQuotes(2) });
    el("favorite-toggle").click();
    assert.equal(el("storage-notice").hidden, true);
  });

  test("shown on load when storage is unavailable; the page still works", async () => {
    const quotes = makeQuotes(2);
    const { el } = await loadPage({ quotes, storage: null, rng: sequenceRng(0) });
    assert.equal(el("storage-notice").hidden, false);
    assert.match(el("storage-notice").textContent, /can't be saved/);
    el("new-quote").click();
    assert.equal(el("quote-text").textContent, quotes[1].text);
    el("favorite-toggle").click();
    assert.deepEqual(favoriteState(el), FAVORITED);
  });

  test("shown after a toggle when saving throws", async () => {
    const { el } = await loadPage({ quotes: makeQuotes(2), storage: createThrowingStorage() });
    assert.equal(el("storage-notice").hidden, true);
    el("favorite-toggle").click();
    assert.equal(el("storage-notice").hidden, false);
    assert.deepEqual(favoriteState(el), FAVORITED);
  });

  test("stays hidden when the saved value is malformed", async () => {
    const storage = createMemoryStorage({ "qotd.favorites.v1": "not json" });
    const { el } = await loadPage({ quotes: makeQuotes(2), storage });
    assert.equal(el("storage-notice").hidden, true);
    assert.deepEqual(favoriteState(el), NOT_FAVORITED);
  });
});
