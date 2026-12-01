/**
 * ClevelandAPI.mjs
 * Functions to get artworks from the Cleveland Museum of Art Open Access API.
 * Docs: https://openaccess-api.clevelandart.org
 */

const BASE_URL = "https://openaccess-api.clevelandart.org/api/artworks/";

// Only ask for the fields we need (the full response is very big)
const FIELDS = "id,title,creators,creation_date,technique,url,images";

/**
 * Search the Cleveland Museum by a keyword.
 * It only returns artworks that are free to use (CC0), and that have an image if onlyWithImage is true.
 * @param {string} term - Word to search, for example "flowers"
 * @param {number} skip - How many results to skip (0 the first time)
 * @param {number} limit - How many artworks to get
 * @param {boolean} onlyWithImage - true to get only artworks that have an image
 * @returns {Promise<{artworks: object[], total: number}>}
 */
export async function searchCleveland(term, skip = 0, limit = 12, onlyWithImage = true) {
  let url = `${BASE_URL}?q=${encodeURIComponent(term)}&cc0=1&skip=${skip}&limit=${limit}&fields=${FIELDS}`;
  if (onlyWithImage) {
    url += "&has_image=1";
  }
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Cleveland search failed (status ${response.status})`);
  }

  const data = await response.json();
  return { artworks: data.data, total: data.info.total };
}

/**
 * Get the full details of one artwork (used by the detail page).
 * @param {number|string} id - The artwork ID
 * @returns {Promise<object|null>} The artwork data, or null if it could not be loaded
 */
export async function getClevelandArtwork(id) {
  try {
    const response = await fetch(`${BASE_URL}${id}`);

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return data.data;
  } catch (error) {
    console.error(`Could not load Cleveland artwork ${id}:`, error);
    return null;
  }
}
