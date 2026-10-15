/** Versioned so a future format can use a new key instead of parsing old data. */
export const STORAGE_KEY = "qotd.favorites.v1";

/**
 * @typedef {object} FavoritesStore
 * @property {(id: string) => boolean} has  whether the quote is a favorite
 * @property {(id: string) => boolean} toggle  flip the quote's favorite state, try to persist
 *   it, and return the new state
 * @property {() => boolean} saveFailed  true if storage is null or any getItem/setItem call
 *   threw; a malformed stored value does NOT set it (it is just treated as empty)
 */

/**
 * Create the visitor's favorites, loaded from and saved to `storage`. Never throws: if storage
 * is unavailable or fails, favorites keep working in memory for the session.
 * @param {object} options
 * @param {Pick<Storage, "getItem" | "setItem"> | null} options.storage  null = unavailable
 * @param {ReadonlySet<string>} options.validIds  ids in the current collection
 * @returns {FavoritesStore}
 */
export function createFavoritesStore({ storage, validIds }) {
  const loaded = load(storage);
  let failed = loaded.failed;
  const favorites = new Set(loaded.ids.filter((id) => validIds.has(id)));

  function persist() {
    if (storage === null) return;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify([...favorites]));
    } catch {
      failed = true;
    }
  }

  return {
    has: (id) => favorites.has(id),
    toggle(id) {
      if (favorites.has(id)) {
        favorites.delete(id);
      } else {
        favorites.add(id);
      }
      persist();
      return favorites.has(id);
    },
    saveFailed: () => failed,
  };
}

/**
 * Read the stored ids. Only unavailable storage or a throwing `getItem` counts as a failure.
 * @param {Pick<Storage, "getItem"> | null} storage
 * @returns {{ ids: string[], failed: boolean }}
 */
function load(storage) {
  if (storage === null) return { ids: [], failed: true };
  try {
    return { ids: parseIds(storage.getItem(STORAGE_KEY)), failed: false };
  } catch {
    return { ids: [], failed: true };
  }
}

/**
 * Parse the stored value into string ids. Missing, malformed, or non-array values yield [].
 * @param {string | null} raw
 * @returns {string[]}
 */
function parseIds(raw) {
  if (raw === null) return [];
  let value;
  try {
    value = JSON.parse(raw);
  } catch {
    return [];
  }
  return Array.isArray(value) ? value.filter((id) => typeof id === "string") : [];
}
