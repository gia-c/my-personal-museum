import { searchMetIds, getMetArtworks } from "./MetAPI.mjs";

async function testMet() {
  const ids = await searchMetIds("flowers");
  console.log("IDs found:", ids.length);

  const result = await getMetArtworks(ids, 0, 12);
  console.log("Artworks with image:", result.artworks.length);
  console.log("First title:", result.artworks[0].title);
  console.log("Next index:", result.nextIndex);
}

testMet();