/**
 * Gallery.mjs
 * Class that shows artwork cards (or a message) inside a container.
 */

import { setImageWithFallback } from "./utils.mjs";

// Museum names shown on each card
const MUSEUM_NAMES = {
  met: "The Met",
  cleveland: "Cleveland Museum of Art",
};

/**
 * Create an HTML element with a class and a text.
 * Using textContent keeps the page safe from strange text in the data.
 * @param {string} tag - Tag name, for example "p"
 * @param {string} className - CSS class
 * @param {string} text - Text inside the element
 * @returns {HTMLElement}
 */
function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

export class Gallery {
  /**
   * @param {HTMLElement} container - The element where the cards will be shown
   */
  constructor(container) {
    this.container = container;
  }

  /** Remove everything inside the container. */
  clear() {
    this.container.replaceChildren();
  }

  /**
   * Show a message (loading, no results, error) instead of cards.
   * @param {string} text - The message
   */
  showMessage(text) {
    this.clear();
    this.container.append(makeElement("p", "gallery-message", text));
  }

  /**
   * Show a list of artworks as cards.
   * @param {object[]} artworks - Artworks in the common format
   */
  showArtworks(artworks) {
    this.clear();

    const list = document.createElement("ul");
    list.className = "card-grid";

    for (const artwork of artworks) {
      list.append(this.createCard(artwork));
    }

    this.container.append(list);
  }

  /**
   * Create the card of one artwork.
   * @param {object} artwork - Artwork in the common format
   * @returns {HTMLLIElement}
   */
  createCard(artwork) {
    const item = document.createElement("li");
    item.className = "card";

    const image = document.createElement("img");
    image.className = "card-image";
    image.loading = "lazy";
    setImageWithFallback(image, artwork.image, artwork.alt);

    const title = makeElement("h3", "card-title", artwork.title);
    const artist = makeElement("p", "card-artist", artwork.artist);
    const date = makeElement("p", "card-date", artwork.date);
    const museum = makeElement("p", `card-museum museum-${artwork.source}`, MUSEUM_NAMES[artwork.source]);

    item.append(image, title, artist, date, museum);

    // Link to the museum website (only if the museum gave one)
    if (artwork.link) {
      const link = document.createElement("a");
      link.href = artwork.link;
      link.textContent = "View at the museum";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", `View ${artwork.title} at the museum (opens in a new tab)`);
      item.append(link);
    }

    return item;
  }
}