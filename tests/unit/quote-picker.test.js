import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { pickRandomQuote, pickNextQuote, displayAuthor } from "../../src/quote-picker.js";
import { QUOTES } from "../../src/quotes.js";
import { makeQuotes, sequenceRng, seededRng } from "../helpers/fakes.js";

describe("pickRandomQuote", () => {
  const quotes = makeQuotes(4);

  test("rng 0 returns the first quote", () => {
    assert.equal(
      pickRandomQuote(quotes, () => 0),
      quotes[0],
    );
  });

  test("rng just below 1 returns the last quote", () => {
    assert.equal(
      pickRandomQuote(quotes, () => 0.999999),
      quotes[3],
    );
  });

  test("rng 0.5 with 4 quotes returns the third quote", () => {
    assert.equal(
      pickRandomQuote(quotes, () => 0.5),
      quotes[2],
    );
  });

  test("draws exactly once", () => {
    const rng = sequenceRng(0.3);
    pickRandomQuote(quotes, rng);
    assert.equal(rng.calls, 1);
  });

  test("throws RangeError for an empty collection", () => {
    assert.throws(() => pickRandomQuote([], () => 0), RangeError);
  });

  test("defaults to Math.random", () => {
    assert.ok(quotes.includes(pickRandomQuote(quotes)));
  });
});

describe("displayAuthor", () => {
  test("returns the author when present", () => {
    assert.equal(displayAuthor({ id: "a", text: "t", author: "Maya Angelou" }), "Maya Angelou");
  });

  test("trims surrounding whitespace", () => {
    assert.equal(displayAuthor({ id: "a", text: "t", author: "  Ada Lovelace " }), "Ada Lovelace");
  });

  for (const [label, author] of [
    ["null", null],
    ["undefined", undefined],
    ["empty", ""],
    ["blank", "   "],
  ]) {
    test(`returns "Unknown" for a ${label} author`, () => {
      assert.equal(displayAuthor({ id: "a", text: "t", author }), "Unknown");
    });
  }

  test('returns "Unknown" when the author field is absent', () => {
    assert.equal(displayAuthor({ id: "a", text: "t" }), "Unknown");
  });
});

const RNG_VALUES = [0, 0.2, 0.4, 0.6, 0.8, 0.999999];

describe("pickNextQuote: choosing the next quote", () => {
  test("never returns the current quote when there are 2+ quotes (FR-004)", () => {
    const quotes = makeQuotes(5);
    const seen = new Set();
    for (const value of RNG_VALUES) {
      const next = pickNextQuote(quotes, "q3", () => value);
      assert.notEqual(next.id, "q3");
      seen.add(next.id);
    }
    assert.deepEqual([...seen].sort(), ["q1", "q2", "q4", "q5"]);
  });

  test("works when the current quote is first or last", () => {
    const quotes = makeQuotes(3);
    for (const value of RNG_VALUES) {
      assert.notEqual(pickNextQuote(quotes, "q1", () => value).id, "q1");
      assert.notEqual(pickNextQuote(quotes, "q3", () => value).id, "q3");
    }
  });

  test("draws exactly once, so it can never loop (research R5)", () => {
    for (const n of [1, 2, 5]) {
      const rng = sequenceRng(0.7);
      pickNextQuote(makeQuotes(n), "q1", rng);
      assert.ok(rng.calls <= 1, `n=${n}: rng called ${rng.calls} times`);
    }
  });

  test("returns the only quote in a one-quote collection (FR-005)", () => {
    const quotes = makeQuotes(1);
    for (const value of [0, 0.5, 0.999999]) {
      for (const currentId of ["q1", null, "missing"]) {
        assert.equal(
          pickNextQuote(quotes, currentId, () => value),
          quotes[0],
        );
      }
    }
  });
});

describe("pickNextQuote: unknown current quote", () => {
  test("behaves like pickRandomQuote when currentId is unknown", () => {
    const quotes = makeQuotes(4);
    for (const value of RNG_VALUES) {
      assert.equal(
        pickNextQuote(quotes, "missing", () => value),
        pickRandomQuote(quotes, () => value),
      );
      assert.equal(
        pickNextQuote(quotes, null, () => value),
        pickRandomQuote(quotes, () => value),
      );
    }
  });
});

describe("pickNextQuote: errors, defaults, and variety", () => {
  test("throws RangeError for an empty collection", () => {
    assert.throws(() => pickNextQuote([], null, () => 0), RangeError);
  });

  test("defaults to Math.random", () => {
    const quotes = makeQuotes(3);
    assert.notEqual(pickNextQuote(quotes, "q2").id, "q2");
  });

  test("SC-003: 100 presses over the built-in collection never repeat and cover ≥ half", () => {
    const rng = seededRng(42);
    let current = pickRandomQuote(QUOTES, rng);
    const seen = new Set([current.id]);
    for (let press = 0; press < 100; press += 1) {
      const next = pickNextQuote(QUOTES, current.id, rng);
      assert.notEqual(next.id, current.id, `repeat at press ${press}`);
      seen.add(next.id);
      current = next;
    }
    assert.ok(seen.size >= Math.ceil(QUOTES.length / 2), `only ${seen.size} distinct quotes`);
  });
});
