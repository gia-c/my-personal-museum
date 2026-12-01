/**
 * artwork.mjs
 * Detail page: shows one artwork. The museum and the ID come from the page address,
 * for example artwork.html?source=met&id=436532
 */

import { initMenu } from "./Menu.mjs";
import { getMetObject } from "./MetAPI.mjs";
import { getClevelandArtwork } from "./ClevelandAPI.mjs";
import { formatMetArtwork, formatClevelandArtwork } from "./ArtworkFormatter.mjs";
import { Favorites } from "./Favorites.mjs";
import { createFavoriteButton } from "./FavoriteButton.mjs";
import { setImageWithFallback, makeElement, MUSEUM_NAMES } from "./utils.mjs";

initMenu();

const favorites = new Favorites();
const titleElement = document.querySelector("#artwork-title");
const statusMessage = document.querySelector("#status");
const detailElement = document.querySelector("#artwork-detail");

/**
 * Show a message to the user.
 * @param {string} message - The text to show
 */
function showStatus(message) {
  statusMessage.textContent = message;
}

/**
 * Show all the information of the artwork on the page.
 * @param {object} artwork - Artwork in the common format
 */
function showArtwork(artwork) {
  document.title = `${artwork.title} | My Personal Museum`;
  titleElement.textContent = artwork.title;

  const image = document.createElement("img");
  image.className = "detail-image";
  setImageWithFallback(image, artwork.imageLarge, artwork.alt);

  const info = document.createElement("div");
  info.className = "detail-info";
  info.append(
    makeElement("p", "detail-artist", artwork.artist),
    makeElement("p", "detail-date", artwork.date),
    makeElement("p", "detail-medium", artwork.medium),
    makeElement("p", `card-museum museum-${artwork.source}`, MUSEUM_NAMES[artwork.source])
  );

  // Only some artworks have a description
  if (artwork.description) {
    info.append(makeElement("p", "detail-description", artwork.description));
  }

  info.append(createFavoriteButton(artwork, favorites));

  // Link to the museum website (only if the museum gave one)
  if (artwork.link) {
    const link = document.createElement("a");
    link.href = artwork.link;
    link.textContent = "See on the museum website";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", `See ${artwork.title} on the museum website (opens in a new tab)`);
    info.append(link);
  }

  detailElement.replaceChildren(image, info);
}

/** Read the page address, load the artwork and show it. */
async function loadArtwork() {
  const params = new URLSearchParams(window.location.search);
  const source = params.get("source");
  const id = params.get("id");

  if (!source || !id) {
    showStatus("No artwork was selected. Go back to the search and choose one.");
    return;
  }

  showStatus("Loading artwork...");

  let artwork = null;

  if (source === "met") {
    const data = await getMetObject(id);
    if (data) {
      artwork = formatMetArtwork(data);
    }
  } else if (source === "cleveland") {
    const data = await getClevelandArtwork(id);
    if (data) {
      artwork = formatClevelandArtwork(data);
    }
  }

  if (!artwork) {
    showStatus("Sorry, we could not load this artwork. Please go back and try again.");
    return;
  }

  showArtwork(artwork);
  showStatus("");
}

loadArtwork();