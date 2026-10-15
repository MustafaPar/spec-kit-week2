import { init } from "./app.js";
import { QUOTES } from "./quotes.js";

/**
 * Return `localStorage`, or null when the browser blocks it (reading the property itself can
 * throw, e.g. with site data disabled or in some sandboxed iframes).
 * @returns {Storage | null}
 */
function getStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

init({ document, quotes: QUOTES, storage: getStorage() });
