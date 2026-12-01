/**
 * MetAPI.mjs
 * Functions to get artworks from The Metropolitan Museum of Art API.
 * Docs: https://metmuseum.github.io/
 */

const BASE_URL = "https://collectionapi.metmuseum.org/public/collection";

// How many object IDs we ask the search for (the Met only gives IDs)
const MAX_IDS = 100;

// How many artworks we request at the same time
const BATCH_SIZE = 12;

/**
 * Search the Met by a keyword.
 * @param {string} term - Word to search, for example "flowers"
 * @param {boolean} onlyWithImage - true to search only artworks that have an image
 * @returns {Promise<number[]>} A list of object IDs (empty if nothing was found)
 */
export async function searchMetIds(term, onlyWithImage = true) {
  let url = `${BASE_URL}/v1.1/search?q=${encodeURIComponent(term)}&limit=${MAX_IDS}`;
  if (onlyWithImage) {
    url += "&hasImages=true";
  }
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Met search failed (status ${response.status})`);
  }

  const data = await response.json();

  // The Met sends null instead of a list when there are no results
  if (!data.objectIDs) {
    return [];
  }
  return data.objectIDs;
}

/**
 * Get the details of one artwork.
 * @param {number} id - The object ID
 * @returns {Promise<object|null>} The artwork data, or null if it could not be loaded
 */
export async function getMetObject(id) {
  try {
    const response = await fetch(`${BASE_URL}/v1/objects/${id}`);

    if (!response.ok) {
      return null;
    }
    return await response.json();
  } catch (error) {
    console.error(`Could not load Met object ${id}:`, error);
    return null;
  }
}

/**
 * Get artworks that have an image, starting at a position of the ID list.
 * It works in groups: every group is requested at the same time.
 * It stops when it has at least "wanted" artworks or when the IDs run out.
 * @param {number[]} ids - The list of IDs from searchMetIds
 * @param {number} startIndex - Where to start in the list (0 the first time)
 * @param {number} wanted - Minimum number of artworks we want
 * @returns {Promise<{artworks: object[], nextIndex: number}>}
 *          nextIndex is where the next "Load more" must start
 */
export async function getMetArtworks(ids, startIndex, wanted = 12, onlyWithImage = true) {
  const artworks = [];
  let nextIndex = startIndex;

  while (artworks.length < wanted && nextIndex < ids.length) {
    const groupIds = ids.slice(nextIndex, nextIndex + BATCH_SIZE);
    nextIndex += groupIds.length;

    // Request all the artworks of this group at the same time
    const group = await Promise.all(groupIds.map((id) => getMetObject(id)));

    // Keep the artworks that loaded (and have an image, if onlyWithImage is true)
    for (const artwork of group) {
      if (artwork && (!onlyWithImage || artwork.primaryImageSmall)) {
        artworks.push(artwork);
      }
    }
  }

  return { artworks, nextIndex };
}