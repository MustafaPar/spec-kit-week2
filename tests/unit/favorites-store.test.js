import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { createFavoritesStore, STORAGE_KEY } from "../../src/favorites-store.js";
import { createMemoryStorage, createThrowingStorage } from "../helpers/fakes.js";

const validIds = new Set(["q1", "q2"]);

/** @param {string} stored raw value already in storage under STORAGE_KEY */
function storeWith(stored) {
  const storage = createMemoryStorage({ [STORAGE_KEY]: stored });
  return { storage, store: createFavoritesStore({ storage, validIds }) };
}

test('STORAGE_KEY is "qotd.favorites.v1"', () => {
  assert.equal(STORAGE_KEY, "qotd.favorites.v1");
});

describe("favorites store: loading", () => {
  test("missing key → empty, no failure", () => {
    const store = createFavoritesStore({ storage: createMemoryStorage(), validIds });
    assert.equal(store.has("q1"), false);
    assert.equal(store.saveFailed(), false);
  });

  test("a valid array → those ids are favorites", () => {
    const { store } = storeWith('["q1","q2"]');
    assert.equal(store.has("q1"), true);
    assert.equal(store.has("q2"), true);
  });

  test("invalid JSON → empty, and NOT a save failure", () => {
    const { store } = storeWith("not json");
    assert.equal(store.has("q1"), false);
    assert.equal(store.saveFailed(), false);
  });

  test("a non-array value → empty, no failure", () => {
    const { store } = storeWith('{"a":1}');
    assert.equal(store.has("q1"), false);
    assert.equal(store.saveFailed(), false);
  });

  test("non-strings and unknown ids are dropped; duplicates collapse", () => {
    const { storage, store } = storeWith('["q1",5,null,"zzz","q1"]');
    assert.equal(store.has("q1"), true);
    assert.equal(store.has("zzz"), false);
    store.toggle("q2");
    assert.deepEqual(JSON.parse(storage.data[STORAGE_KEY]), ["q1", "q2"]);
  });

  test("storage null → empty and saveFailed", () => {
    const store = createFavoritesStore({ storage: null, validIds });
    assert.equal(store.has("q1"), false);
    assert.equal(store.saveFailed(), true);
  });

  test("getItem throwing → empty and saveFailed, without throwing", () => {
    const storage = createThrowingStorage({ onGet: true, onSet: false });
    const store = createFavoritesStore({ storage, validIds });
    assert.equal(store.has("q1"), false);
    assert.equal(store.saveFailed(), true);
  });
});

describe("favorites store: toggling", () => {
  test("toggle on, then off, persisting the exact JSON array", () => {
    const storage = createMemoryStorage();
    const store = createFavoritesStore({ storage, validIds });
    assert.equal(store.toggle("q1"), true);
    assert.equal(store.has("q1"), true);
    assert.equal(storage.data[STORAGE_KEY], '["q1"]');
    assert.equal(store.toggle("q1"), false);
    assert.equal(store.has("q1"), false);
    assert.equal(storage.data[STORAGE_KEY], "[]");
  });

  test("never stores a duplicate (FR-009)", () => {
    const { storage, store } = storeWith('["q1"]');
    store.toggle("q2");
    store.toggle("q2");
    store.toggle("q2");
    assert.deepEqual(JSON.parse(storage.data[STORAGE_KEY]), ["q1", "q2"]);
  });

  test("a new store over the same storage sees saved favorites (reload)", () => {
    const storage = createMemoryStorage();
    createFavoritesStore({ storage, validIds }).toggle("q2");
    assert.equal(createFavoritesStore({ storage, validIds }).has("q2"), true);
  });

  test("setItem throwing → memory still updates and saveFailed becomes true", () => {
    const store = createFavoritesStore({ storage: createThrowingStorage(), validIds });
    assert.equal(store.saveFailed(), false);
    assert.equal(store.toggle("q1"), true);
    assert.equal(store.has("q1"), true);
    assert.equal(store.saveFailed(), true);
  });

  test("storage null → toggling still works for the session", () => {
    const store = createFavoritesStore({ storage: null, validIds });
    assert.equal(store.toggle("q1"), true);
    assert.equal(store.has("q1"), true);
    assert.equal(store.saveFailed(), true);
  });
});
