/**
 * Surprise.mjs
 * Finds a random artwork from a random theme and a random museum.
 */

import { searchMetIds, getMetArtworks } from "./MetAPI.mjs";
import { searchCleveland } from "./ClevelandAPI.mjs";
import { formatMetArtwork, formatClevelandArtwork } from "./ArtworkFormatter.mjs";

// Themes that the surprise can choose from
const THEMES = ["flowers", "portrait", "sea", "cats", "garden", "horse", "mountain", "winter", "dance", "bird", "ship", "moon"];

// For Cleveland we choose among the first results of the theme
const MAX_RANDOM_POSITION = 100;

/**
 * Get a random whole number from 0 up to (but not including) max.
 * @param {number} max - The limit
 * @returns {number}
 */
function randomNumber(max) {
  return Math.floor(Math.random() * max);
}

/**
 * Get a random artwork with image from the Met.
 * @param {string} theme - The word to search
 * @returns {Promise<object|null>} Artwork in the common format, or null
 */
async function getRandomMet(theme) {
  const ids = await searchMetIds(theme, true);

  if (ids.length === 0) {
    return null;
  }

  // Start at a random position and take the first artwork that has an image
  let result = await getMetArtworks(ids, randomNumber(ids.length), 1, true);

  // If nothing was found after that position, try from the beginning
  if (result.artworks.length === 0) {
    result = await getMetArtworks(ids, 0, 1, true);
  }

  if (result.artworks.length === 0) {
    return null;
  }
  return formatMetArtwork(result.artworks[0]);
}

/**
 * Get a random artwork from the Cleveland Museum.
 * @param {string} theme - The word to search
 * @returns {Promise<object|null>} Artwork in the common format, or null
 */
async function getRandomCleveland(theme) {
  // First we ask for one artwork just to know how many there are
  const first = await searchCleveland(theme, 0, 1, true);

  if (first.total === 0) {
    return null;
  }

  const lastPosition = Math.min(first.total, MAX_RANDOM_POSITION);
  const result = await searchCleveland(theme, randomNumber(lastPosition), 1, true);

  if (result.artworks.length === 0) {
    return null;
  }
  return formatClevelandArtwork(result.artworks[0]);
}

/**
 * Find a random artwork. It tries up to 3 times, because a theme can have no results.
 * @returns {Promise<object|null>} Artwork in the common format, or null if none was found
 */
export async function findRandomArtwork() {
  for (let attempt = 0; attempt < 3; attempt++) {
    const theme = THEMES[randomNumber(THEMES.length)];
    let artwork;

    if (randomNumber(2) === 0) {
      artwork = await getRandomMet(theme);
    } else {
      artwork = await getRandomCleveland(theme);
    }

    if (artwork) {
      return artwork;
    }
  }
  return null;
}