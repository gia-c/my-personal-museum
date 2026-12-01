/**
 * main.mjs
 * Home page: search both museums, show the results, apply the filters,
 * load more artworks and find a surprise artwork.
 */

import { initMenu } from "./Menu.mjs";
import { searchMetIds, getMetArtworks } from "./MetAPI.mjs";
import { searchCleveland } from "./ClevelandAPI.mjs";
import { formatMetArtwork, formatClevelandArtwork } from "./ArtworkFormatter.mjs";
import { Gallery } from "./Gallery.mjs";
import { Favorites } from "./Favorites.mjs";
import { findRandomArtwork } from "./Surprise.mjs";

initMenu();

// How many artworks we ask for each time
const PAGE_SIZE = 12;

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const themeButtons = document.querySelectorAll(".theme-button");
const statusMessage = document.querySelector("#status");

const museumFilter = document.querySelector("#museum-filter");
const imagesFilter = document.querySelector("#images-filter");
const metSection = document.querySelector("#met-section");
const clevelandSection = document.querySelector("#cleveland-section");

const metMoreButton = document.querySelector("#met-more");
const clevelandMoreButton = document.querySelector("#cleveland-more");
const surpriseButton = document.querySelector("#surprise-button");

const favorites = new Favorites();
const metGallery = new Gallery(document.querySelector("#met-results"), favorites);
const clevelandGallery = new Gallery(document.querySelector("#cleveland-results"), favorites);

// What we need to remember to load more artworks
let lastTerm = "";
let metIds = [];
let metNextIndex = 0;
let clevelandNextSkip = 0;
let clevelandTotal = 0;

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
    gallery.showMessage(`No artworks found for "${term}".`, "empty");
    return;
  }
  gallery.showArtworks(artworks);
}

/**
 * Move the keyboard focus to the title link of a card.
 * @param {HTMLElement|null} card - The card (can be null)
 */
function focusCard(card) {
  if (card) {
    card.querySelector("a").focus();
  }
}

/**
 * Search the Met and show the first artworks in its gallery.
 * @param {string} term - The word to search
 * @returns {Promise<boolean>} true if it worked, false if there was an error
 */
async function loadMet(term) {
  metGallery.showMessage("Loading...", "loading");
  metMoreButton.hidden = true;

  try {
    metIds = await searchMetIds(term, imagesFilter.checked);
    const result = await getMetArtworks(metIds, 0, PAGE_SIZE, imagesFilter.checked);
    metNextIndex = result.nextIndex;

    const artworks = result.artworks.map((artwork) => formatMetArtwork(artwork));
    showResults(metGallery, artworks, term);

    // Show the button only if there are more IDs to check
    metMoreButton.hidden = metNextIndex >= metIds.length;
    return true;
  } catch (error) {
    console.error("Met error:", error);
    metGallery.showMessage("Sorry, we could not load artworks from The Met. Please try again.", "error");
    return false;
  }
}

/**
 * Search the Cleveland Museum and show the first artworks in its gallery.
 * @param {string} term - The word to search
 * @returns {Promise<boolean>} true if it worked, false if there was an error
 */
async function loadCleveland(term) {
  clevelandGallery.showMessage("Loading...", "loading");
  clevelandMoreButton.hidden = true;

  try {
    const result = await searchCleveland(term, 0, PAGE_SIZE, imagesFilter.checked);
    clevelandNextSkip = PAGE_SIZE;
    clevelandTotal = result.total;

    const artworks = result.artworks.map((artwork) => formatClevelandArtwork(artwork));
    showResults(clevelandGallery, artworks, term);

    // Show the button only if the museum has more artworks
    clevelandMoreButton.hidden = clevelandNextSkip >= clevelandTotal;
    return true;
  } catch (error) {
    console.error("Cleveland error:", error);
    clevelandGallery.showMessage("Sorry, we could not load artworks from the Cleveland Museum. Please try again.", "error");
    return false;
  }
}

/** Load the next artworks of the Met and add them to the gallery. */
async function loadMoreMet() {
  metMoreButton.disabled = true;
  metMoreButton.textContent = "Loading...";

  try {
    const result = await getMetArtworks(metIds, metNextIndex, PAGE_SIZE, imagesFilter.checked);
    metNextIndex = result.nextIndex;

    const artworks = result.artworks.map((artwork) => formatMetArtwork(artwork));
    const firstNewCard = metGallery.addArtworks(artworks);

    metMoreButton.hidden = metNextIndex >= metIds.length;
    showStatus(`Loaded ${artworks.length} more artworks from The Met.`);
    focusCard(firstNewCard);
  } catch (error) {
    console.error("Met error:", error);
    showStatus("Sorry, we could not load more artworks from The Met. Please try again.");
  }

  metMoreButton.disabled = false;
  metMoreButton.textContent = "Load more from The Met";
}

/** Load the next artworks of the Cleveland Museum and add them to the gallery. */
async function loadMoreCleveland() {
  clevelandMoreButton.disabled = true;
  clevelandMoreButton.textContent = "Loading...";

  try {
    const result = await searchCleveland(lastTerm, clevelandNextSkip, PAGE_SIZE, imagesFilter.checked);
    clevelandNextSkip += PAGE_SIZE;
    clevelandTotal = result.total;

    const artworks = result.artworks.map((artwork) => formatClevelandArtwork(artwork));
    const firstNewCard = clevelandGallery.addArtworks(artworks);

    clevelandMoreButton.hidden = clevelandNextSkip >= clevelandTotal;
    showStatus(`Loaded ${artworks.length} more artworks from the Cleveland Museum.`);
    focusCard(firstNewCard);
  } catch (error) {
    console.error("Cleveland error:", error);
    showStatus("Sorry, we could not load more artworks from the Cleveland Museum. Please try again.");
  }

  clevelandMoreButton.disabled = false;
  clevelandMoreButton.textContent = "Load more from Cleveland";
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

  lastTerm = cleanTerm;
  showStatus(`Searching for ${cleanTerm}...`);

  const [metWorked, clevelandWorked] = await Promise.all([loadMet(cleanTerm), loadCleveland(cleanTerm)]);

  if (!metWorked && !clevelandWorked) {
    showStatus("We could not load any results. Please check your connection and try again.");
  } else if (!metWorked || !clevelandWorked) {
    showStatus(`Showing results for ${cleanTerm}, but one museum could not be loaded.`);
  } else {
    showStatus(`Showing results for ${cleanTerm}.`);
  }
}

/** Show or hide the museum sections according to the museum filter. */
function applyMuseumFilter() {
  const choice = museumFilter.value;
  const names = {
    all: "both museums",
    met: "The Met",
    cleveland: "the Cleveland Museum of Art",
  };

  metSection.hidden = choice === "cleveland";
  clevelandSection.hidden = choice === "met";
  showStatus(`Showing artworks from ${names[choice]}.`);
}

/** Find a random artwork and open its detail page. */
async function handleSurprise() {
  surpriseButton.disabled = true;
  showStatus("Looking for a surprise...");

  let artwork = null;
  try {
    artwork = await findRandomArtwork();
  } catch (error) {
    console.error("Surprise error:", error);
  }

  surpriseButton.disabled = false;

  if (artwork) {
    window.location.href = `artwork.html?source=${artwork.source}&id=${artwork.id}`;
  } else {
    showStatus("We could not find a surprise this time. Please try again.");
  }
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

// Museum filter: no new search is needed
museumFilter.addEventListener("change", applyMuseumFilter);

// Image filter: search again with the last word, if there was one
imagesFilter.addEventListener("change", () => {
  if (lastTerm !== "") {
    handleSearch(lastTerm);
  }
});

// Load more buttons
metMoreButton.addEventListener("click", loadMoreMet);
clevelandMoreButton.addEventListener("click", loadMoreCleveland);

// Surprise me button
surpriseButton.addEventListener("click", handleSurprise);