import { readFile } from "node:fs/promises";
import { JSDOM } from "jsdom";
import { init } from "../../src/app.js";
import { createMemoryStorage } from "./fakes.js";

const html = await readFile(new URL("../../index.html", import.meta.url), "utf8");

/**
 * Build the real index.html in jsdom and wire it with `init`, as the browser would on load.
 * Calling it again with the same `storage` simulates a page reload.
 * @param {object} options
 * @param {readonly import("../../src/quotes.js").Quote[]} options.quotes
 * @param {object | null} [options.storage] Storage-like object, or null for unavailable storage
 * @param {() => number} [options.rng]
 * @returns {Promise<{ dom: JSDOM, document: Document, storage: object | null, el: (id: string) => HTMLElement }>}
 */
export async function loadPage({ quotes, storage = createMemoryStorage(), rng = Math.random }) {
  const dom = new JSDOM(html);
  const { document } = dom.window;
  init({ document, quotes, storage, rng });
  return { dom, document, storage, el: (id) => document.getElementById(id) };
}
