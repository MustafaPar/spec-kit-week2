import { pickRandomQuote, pickNextQuote, displayAuthor } from "./quote-picker.js";
import { createFavoritesStore } from "./favorites-store.js";

/** @typedef {import("./quotes.js").Quote} Quote */

const STORAGE_NOTICE =
  "Favorites can't be saved in this browser. They will last until you close the page.";

/**
 * Wire the page. Called by main.js with real dependencies, and by tests with fakes.
 * @param {object} deps
 * @param {Document} deps.document
 * @param {readonly Quote[]} deps.quotes  non-empty
 * @param {Pick<Storage, "getItem" | "setItem"> | null} deps.storage  null = unavailable
 * @param {() => number} [deps.rng=Math.random]
 */
export function init({ document, quotes, storage, rng = Math.random }) {
  const el = {
    text: document.getElementById("quote-text"),
    author: document.getElementById("quote-author"),
    newQuote: document.getElementById("new-quote"),
    favorite: document.getElementById("favorite-toggle"),
    glyph: document.querySelector("#favorite-toggle .favorite-glyph"),
    notice: document.getElementById("storage-notice"),
  };
  const store = createFavoritesStore({ storage, validIds: new Set(quotes.map((q) => q.id)) });
  let currentQuote;

  /** @param {Quote} quote */
  function render(quote) {
    currentQuote = quote;
    el.text.textContent = quote.text;
    el.author.textContent = `— ${displayAuthor(quote)}`;
    renderFavorite();
  }

  function renderFavorite() {
    const isFavorite = store.has(currentQuote.id);
    el.favorite.setAttribute("aria-pressed", String(isFavorite));
    el.favorite.setAttribute(
      "aria-label",
      isFavorite ? "Remove from favorites" : "Add to favorites",
    );
    el.glyph.textContent = isFavorite ? "★" : "☆";
  }

  function renderNotice() {
    el.notice.hidden = !store.saveFailed();
    el.notice.textContent = store.saveFailed() ? STORAGE_NOTICE : "";
  }

  el.newQuote.addEventListener("click", () => {
    render(pickNextQuote(quotes, currentQuote.id, rng));
  });

  el.favorite.addEventListener("click", () => {
    store.toggle(currentQuote.id);
    renderFavorite();
    renderNotice();
  });

  render(pickRandomQuote(quotes, rng));
  renderNotice();
}
