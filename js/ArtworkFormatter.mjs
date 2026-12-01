/**
 * ArtworkFormatter.mjs
 * Converts the artwork data of each museum into one common format,
 * so the rest of the app does not need to know which museum it came from.
 */

/**
 * Return the text, or a default text when the value is empty.
 * @param {string|null|undefined} value - The text to check
 * @param {string} defaultText - Text to use when the value is empty
 * @returns {string}
 */
function textOrDefault(value, defaultText) {
  if (typeof value === "string" && value.trim() !== "") {
    return value.trim();
  }
  return defaultText;
}

/**
 * Create the alternative text for an image.
 * @param {string} title - Artwork title
 * @param {string} artist - Artist name
 * @returns {string}
 */
function makeAltText(title, artist) {
  return `${title} by ${artist}`;
}

/**
 * Remove HTML tags from a text (in case the museum sends them).
 * @param {string|null|undefined} value - The text to clean
 * @returns {string}
 */
function removeTags(value) {
  if (typeof value !== "string") {
    return "";
  }
  return value.replace(/<[^>]*>/g, "");
}

/**
 * Convert an artwork from the Met into the common format.
 * @param {object} artwork - Artwork data from MetAPI.mjs
 * @returns {object}
 */
export function formatMetArtwork(artwork) {
  const title = textOrDefault(artwork.title, "Untitled");
  const artist = textOrDefault(artwork.artistDisplayName, "Unknown artist");

  return {
    source: "met",
    id: artwork.objectID,
    key: `met-${artwork.objectID}`,
    title: title,
    artist: artist,
    date: textOrDefault(artwork.objectDate, "Date unknown"),
    medium: textOrDefault(artwork.medium, "Medium not listed"),
    image: artwork.primaryImageSmall || "",
    imageLarge: artwork.primaryImage || artwork.primaryImageSmall || "",
    alt: makeAltText(title, artist),
    link: artwork.objectURL || "",
    description: "",
  };
}

/**
 * Convert an artwork from the Cleveland Museum into the common format.
 * @param {object} artwork - Artwork data from ClevelandAPI.mjs
 * @returns {object}
 */
export function formatClevelandArtwork(artwork) {
  const title = textOrDefault(artwork.title, "Untitled");

  // Some artworks have no creators, so we check the list first
  let artistName = "";
  if (artwork.creators && artwork.creators.length > 0) {
    artistName = artwork.creators[0].description;
  }
  const artist = textOrDefault(artistName, "Unknown artist");

  // The image can be missing, so we check each step
  let imageUrl = "";
  if (artwork.images && artwork.images.web) {
    imageUrl = artwork.images.web.url;
  }

  return {
    source: "cleveland",
    id: artwork.id,
    key: `cleveland-${artwork.id}`,
    title: title,
    artist: artist,
    date: textOrDefault(artwork.creation_date, "Date unknown"),
    medium: textOrDefault(artwork.technique, "Medium not listed"),
    image: imageUrl,
    imageLarge: imageUrl,
    alt: makeAltText(title, artist),
    link: artwork.url || "",
    description: textOrDefault(removeTags(artwork.description), ""),
  };
}