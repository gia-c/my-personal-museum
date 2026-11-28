/**
 * main.mjs
 * Home page: search both museums and show the results.
 */

import { searchMetIds, getMetArtworks } from "./MetAPI.mjs";
import { searchCleveland } from "./ClevelandAPI.mjs";
import { formatMetArtwork, formatClevelandArtwork } from "./ArtworkFormatter.mjs";
import { Gallery } from "./Gallery.mjs";
import { initMenu } from "./Menu.mjs";

initMenu();

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const themeButtons = document.querySelectorAll(".theme-button");
const statusMessage = document.querySelector("#status");

const metGallery = new Gallery(document.querySelector("#met-results"));
const clevelandGallery = new Gallery(document.querySelector("#cleveland-results"));

/**
 * Show a message to the user.
 * @param {string} message - The text to show
 */
function showStatus(message) {
  statusMessage.textContent = message;
}

/**
 * Show the artworks in a gallery, or a message if there are none.
 * @param {Gallery} gallery - The gallery to fill
 * @param {object[]} artworks - Artworks in the common format
 * @param {string} term - The word that was searched
 */
function showResults(gallery, artworks, term) {
  if (artworks.length === 0) {
    gallery.showMessage(`No artworks found for "${term}".`);
    return;
  }
  gallery.showArtworks(artworks);
}

/**
 * Search the Met and show the results in its gallery.
 * @param {string} term - The word to search
 */
async function loadMet(term) {
  metGallery.showMessage("Loading...");

  try {
    const ids = await searchMetIds(term);
    const result = await getMetArtworks(ids, 0, 12);
    const artworks = result.artworks.map((artwork) => formatMetArtwork(artwork));
    showResults(metGallery, artworks, term);
  } catch (error) {
    console.error("Met error:", error);
    metGallery.showMessage("Sorry, we could not load artworks from The Met. Please try again.");
  }
}

/**
 * Search the Cleveland Museum and show the results in its gallery.
 * @param {string} term - The word to search
 */
async function loadCleveland(term) {
  clevelandGallery.showMessage("Loading...");

  try {
    const result = await searchCleveland(term, 0, 12);
    const artworks = result.artworks.map((artwork) => formatClevelandArtwork(artwork));
    showResults(clevelandGallery, artworks, term);
  } catch (error) {
    console.error("Cleveland error:", error);
    clevelandGallery.showMessage("Sorry, we could not load artworks from the Cleveland Museum. Please try again.");
  }
}

/**
 * Check the search term and search both museums at the same time.
 * @param {string} term - What the user wants to search
 */
async function handleSearch(term) {
  const cleanTerm = term.trim();

  if (cleanTerm === "") {
    showStatus("Please type a theme to search.");
    searchInput.focus();
    return;
  }

  showStatus(`Searching for ${cleanTerm}...`);
  await Promise.all([loadMet(cleanTerm), loadCleveland(cleanTerm)]);
  showStatus(`Showing results for ${cleanTerm}.`);
}

// When the form is sent (button or Enter key)
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  handleSearch(searchInput.value);
});

// When a suggested theme is clicked
for (const button of themeButtons) {
  button.addEventListener("click", () => {
    searchInput.value = button.dataset.theme;
    handleSearch(button.dataset.theme);
  });
}