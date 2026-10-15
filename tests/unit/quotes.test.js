import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { QUOTES } from "../../src/quotes.js";

const KEBAB_CASE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

describe("QUOTES collection", () => {
  test("contains at least 20 quotes (FR-001)", () => {
    assert.ok(QUOTES.length >= 20, `expected >= 20 quotes, got ${QUOTES.length}`);
  });

  test("every id is kebab-case", () => {
    for (const quote of QUOTES) {
      assert.match(quote.id, KEBAB_CASE, `invalid id: ${quote.id}`);
    }
  });

  test("every id is unique", () => {
    const ids = QUOTES.map((quote) => quote.id);
    assert.equal(new Set(ids).size, ids.length);
  });

  test("every text is non-empty after trimming", () => {
    for (const quote of QUOTES) {
      assert.equal(typeof quote.text, "string", `text of ${quote.id}`);
      assert.ok(quote.text.trim().length > 0, `empty text: ${quote.id}`);
    }
  });

  test("author is a string, null, or absent", () => {
    for (const quote of QUOTES) {
      const { author } = quote;
      assert.ok(
        author === undefined || author === null || typeof author === "string",
        `invalid author for ${quote.id}`,
      );
    }
  });

  test("the collection is frozen", () => {
    assert.ok(Object.isFrozen(QUOTES));
  });
});
