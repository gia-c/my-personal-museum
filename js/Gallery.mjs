/**
 * Gallery.mjs
 * Class that shows artwork cards (or a message) inside a container.
 */

import { setImageWithFallback, makeElement, MUSEUM_NAMES } from "./utils.mjs";
import { createFavoriteButton } from "./FavoriteButton.mjs";

export class Gallery {
  /**
   * @param {HTMLElement} container - The element where the cards will be shown
   * @param {Favorites} favorites - The favorites list (from Favorites.mjs)
   * @param {Function|null} onRemove - Optional. If it is given, every card shows
   *        a Remove button and this function is called after an artwork is removed.
   */
  constructor(container, favorites, onRemove = null) {
    this.container = container;
    this.favorites = favorites;
    this.onRemove = onRemove;
    this.list = null;
  }

  /** Remove everything inside the container. */
  clear() {
    this.container.replaceChildren();
    this.list = null;
  }

  /**
   * Show a message (loading, no results, error) instead of cards.
   * @param {string} text - The message
   * @param {string} type - "info" (default), "loading", "empty" or "error"
   */
  showMessage(text, type = "info") {
    this.clear();

    const message = makeElement("p", `gallery-message message-${type}`, text);

    // An error is announced right away by screen readers
    if (type === "error") {
      message.setAttribute("role", "alert");
    }

    this.container.append(message);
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
    this.list = list;
  }

  /**
   * Add more cards at the end of the list that is already shown.
   * @param {object[]} artworks - Artworks in the common format
   * @returns {HTMLElement|null} The first new card (or null if there are none)
   */
  addArtworks(artworks) {
    // If nothing is shown yet, start a new list
    if (!this.list) {
      this.showArtworks(artworks);
      return this.list.firstElementChild;
    }

    let firstNewCard = null;

    for (const artwork of artworks) {
      const card = this.createCard(artwork);
      if (!firstNewCard) {
        firstNewCard = card;
      }
      this.list.append(card);
    }

    return firstNewCard;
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

    const title = document.createElement("h3");
    title.className = "card-title";
    const titleLink = document.createElement("a");
    titleLink.href = `artwork.html?source=${artwork.source}&id=${artwork.id}`;
    titleLink.textContent = artwork.title;
    title.append(titleLink);

    const artist = makeElement("p", "card-artist", artwork.artist);
    const date = makeElement("p", "card-date", artwork.date);
    const museum = makeElement("p", `card-museum museum-${artwork.source}`, MUSEUM_NAMES[artwork.source]);

    // The image goes inside a wrapper, so the hover zoom stays inside the card
    const imageWrapper = document.createElement("div");
    imageWrapper.className = "card-image-wrapper";
    imageWrapper.append(image);

    item.append(imageWrapper, title, artist, date, museum);
    // On the collection page we show Remove, everywhere else the heart button
    if (this.onRemove) {
      item.append(this.createRemoveButton(artwork));
    } else {
      item.append(createFavoriteButton(artwork, this.favorites));
    }

    // Link to the museum website (only if the museum gave one)
    if (artwork.link) {
      const link = document.createElement("a");
      link.href = artwork.link;
      link.textContent = "View at the museum";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      
      // Extra text only for screen readers, so every link has a different name
      link.append(makeElement("span", "visually-hidden", `: ${artwork.title} (opens in a new tab)`));
      item.append(link);
    }

    return item;
  }
  /**
   * Create the Remove button of an artwork (used on the collection page).
   * @param {object} artwork - Artwork in the common format
   * @returns {HTMLButtonElement}
   */
  createRemoveButton(artwork) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "remove-button";
    button.textContent = "Remove";
    button.setAttribute("aria-label", `Remove ${artwork.title} from favorites`);

    button.addEventListener("click", () => {
      this.favorites.remove(artwork.key);
      this.onRemove(artwork);
    });

    return button;
  }
}