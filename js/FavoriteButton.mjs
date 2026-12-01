/**
 * FavoriteButton.mjs
 * Creates the heart button used on the cards and on the detail page.
 */

// Heart icon (drawn with CSS: outline when not saved, filled when saved)
const HEART_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;

/**
 * Create the heart button of an artwork.
 * @param {object} artwork - Artwork in the common format
 * @param {Favorites} favorites - The favorites list
 * @returns {HTMLButtonElement}
 */
export function createFavoriteButton(artwork, favorites) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "favorite-button";
  button.innerHTML = HEART_ICON;
  button.setAttribute("aria-label", `Save ${artwork.title} to favorites`);

  // aria-pressed is "true" when the artwork is saved
  button.setAttribute("aria-pressed", String(favorites.isFavorite(artwork.key)));

  button.addEventListener("click", () => {
    const isSaved = favorites.toggle(artwork);
    button.setAttribute("aria-pressed", String(isSaved));
  });

  return button;
}