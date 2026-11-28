import { searchMetIds, getMetArtworks } from "./MetAPI.mjs";
import { searchCleveland, getClevelandArtwork } from "./ClevelandAPI.mjs";

async function testBothMuseums() {
  const ids = await searchMetIds("flowers");
  const metResult = await getMetArtworks(ids, 0, 12);
  console.log("Met artworks:", metResult.artworks.length);

  const clevelandResult = await searchCleveland("flowers", 0, 12);
  console.log("Cleveland total:", clevelandResult.total);
  console.log("Cleveland artworks:", clevelandResult.artworks.length);

  const first = clevelandResult.artworks[0];
  console.log("First Cleveland title:", first.title);

  const detail = await getClevelandArtwork(first.id);
  console.log("Detail title:", detail.title);
  console.log("Description:", detail.description);
}

testBothMuseums();