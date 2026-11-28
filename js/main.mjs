import { setImageWithFallback } from "./utils.mjs";

const goodImage = document.createElement("img");
setImageWithFallback(goodImage, "https://openaccess-cdn.clevelandart.org/1953.155/1953.155_web.jpg", "Spring Flowers");

const emptyImage = document.createElement("img");
setImageWithFallback(emptyImage, "", "Artwork without image");

const brokenImage = document.createElement("img");
setImageWithFallback(brokenImage, "https://example.com/does-not-exist.jpg", "Broken link");

for (const image of [goodImage, emptyImage, brokenImage]) {
  image.width = 250;
  document.querySelector("main").append(image);
}