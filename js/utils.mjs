/**
 * utils.mjs
 * Small helper functions used in several pages.
 */

// Image shown when an artwork has no image or the image fails to load
export const PLACEHOLDER_IMAGE = "images/placeholder.svg";

/**
 * Put an image in an <img> element. If there is no image, or the image
 * fails to load, the placeholder is shown instead.
 * @param {HTMLImageElement} imageElement - The <img> element
 * @param {string} src - The image address (can be empty)
 * @param {string} altText - Alternative text for the image
 */
export function setImageWithFallback(imageElement, src, altText) {
  imageElement.alt = altText;

  // No image at all: show the placeholder right away
  if (!src) {
    imageElement.src = PLACEHOLDER_IMAGE;
    imageElement.alt = `${altText} (image not available)`;
    return;
  }

  // If the image fails to load, show the placeholder (only one time)
  imageElement.addEventListener(
    "error",
    () => {
      imageElement.src = PLACEHOLDER_IMAGE;
      imageElement.alt = `${altText} (image not available)`;
    },
    { once: true }
  );

  imageElement.src = src;
}