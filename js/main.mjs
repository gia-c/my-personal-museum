import { searchMetIds, getMetArtworks } from "./MetAPI.mjs";
import { searchCleveland } from "./ClevelandAPI.mjs";
import { formatMetArtwork, formatClevelandArtwork } from "./ArtworkFormatter.mjs";

async function testFormatter() {
  const ids = await searchMetIds("flowers");
  const metResult = await getMetArtworks(ids, 0, 12);
  console.log("Met formatted:", formatMetArtwork(metResult.artworks[0]));

  const clevelandResult = await searchCleveland("flowers", 0, 12);
  console.log("Cleveland formatted:", formatClevelandArtwork(clevelandResult.artworks[0]));

  // An artwork with missing data, to test the default texts
  const empty = formatClevelandArtwork({ id: 1, title: "", creators: [], images: null });
  console.log("Empty artwork:", empty);
}

testFormatter();