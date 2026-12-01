/**
 * collection.mjs
 * My Collection page: shows the saved artworks, and lets the user
 * remove one or clear the whole collection.
 */

import { initMenu } from "./Menu.mjs";
import { Favorites } from "./Favorites.mjs";
import { Gallery } from "./Gallery.mjs";

initMenu();

const titleElement = document.querySelector("#collection-title");
const countElement = document.querySelector("#collection-count");
const clearButton = document.querySelector("#clear-button");
const statusMessage = document.querySelector("#status");

const favorites = new Favorites();

// The third value makes every card show a Remove button
const gallery = new Gallery(document.querySelector("#collection-results"), favorites, handleRemove);

/**
 * Show a message to the user.
 * @param {string} message - The text to show
 */
function showStatus(message) {
  statusMessage.textContent = message;
}

/** Show the saved artworks, or a message if there are none. */
function showCollection() {
  const artworks = favorites.getAll();
  const total = artworks.length;

  countElement.textContent = total === 1 ? "1 saved artwork" : `${total} saved artworks`;
  clearButton.hidden = total === 0;

  if (total === 0) {
    gallery.showMessage("You have no saved artworks yet. Search for a theme and press the heart button to save one.");
    return;
  }

  gallery.showArtworks(artworks);
}

/**
 * Called after an artwork is removed.
 * @param {object} artwork - The artwork that was removed
 */
function handleRemove(artwork) {
  showCollection();
  showStatus(`Removed ${artwork.title} from your collection.`);
  // The removed card is gone, so we move the focus to the title
  titleElement.focus();
}

// Clear button: ask first, then remove everything
clearButton.addEventListener("click", () => {
  const confirmed = window.confirm("Remove all your saved artworks?");

  if (confirmed) {
    favorites.clear();
    showCollection();
    showStatus("Your collection is now empty.");
    titleElement.focus();
  }
});

showCollection();