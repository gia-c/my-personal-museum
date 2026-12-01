// Name under which the list is saved in the browser
const STORAGE_KEY = "myMuseumFavorites";

export class Favorites {
  constructor() {
    this.items = this.load();
  }

  /**
   * Read the saved list from the browser.
   * @returns {object[]} The saved artworks (empty list if there are none)
   */
  load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const list = JSON.parse(saved);
        // Make sure we really got a list
        if (Array.isArray(list)) {
          return list;
        }
      }
    } catch (error) {
      console.error("Could not read the favorites:", error);
    }
    return [];
  }

  /** Save the current list in the browser. */
  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.items));
    } catch (error) {
      console.error("Could not save the favorites:", error);
    }
  }

  /**
   * @returns {object[]} All the favorite artworks
   */
  getAll() {
    return this.items;
  }

  /**
   * @returns {number} How many favorites there are
   */
  count() {
    return this.items.length;
  }

  /**
   * Check if an artwork is a favorite.
   * @param {string} key - The artwork key, for example "met-123"
   * @returns {boolean}
   */
  isFavorite(key) {
    return this.items.some((item) => item.key === key);
  }

  /**
   * Add an artwork (it is ignored if it is already a favorite).
   * @param {object} artwork - Artwork in the common format
   */
  add(artwork) {
    if (!this.isFavorite(artwork.key)) {
      this.items.push(artwork);
      this.save();
    }
  }

  /**
   * Remove an artwork from the favorites.
   * @param {string} key - The artwork key
   */
  remove(key) {
    this.items = this.items.filter((item) => item.key !== key);
    this.save();
  }

  /**
   * Add the artwork if it is not a favorite, or remove it if it is.
   * @param {object} artwork - Artwork in the common format
   * @returns {boolean} true if it is a favorite now, false if it was removed
   */
  toggle(artwork) {
    if (this.isFavorite(artwork.key)) {
      this.remove(artwork.key);
      return false;
    }
    this.add(artwork);
    return true;
  }

  /** Remove all the favorites. */
  clear() {
    this.items = [];
    this.save();
  }
}