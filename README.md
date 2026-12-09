# My Personal Museum

Search a theme and explore artworks from two museums side by side: The Metropolitan Museum of Art (New York) and the Cleveland Museum of Art. Save your favorites in your own collection.

- **Live site:** https://gia-c.github.io/my-personal-museum/
- **Repository:** https://github.com/gia-c/my-personal-museum

## Features

- Theme search in both museums at the same time
- Suggested themes (one click)
- Filters: by museum, and only artworks with images
- Artwork detail page
- Favorites with a heart button, saved in the browser (localStorage)
- My Collection page: remove one artwork or clear all
- Load more and Surprise me buttons
- Loading, empty and error messages
- Responsive design with a hamburger menu, and accessibility support (keyboard, screen readers, reduced motion)

## Third-party APIs

| API | Used for | API key |
|---|---|---|
| [The Met Collection API](https://metmuseum.github.io/) | Search and artwork details | No |
| [Cleveland Museum of Art Open Access API](https://openaccess-api.clevelandart.org) | Search and artwork details | No |

## Technologies

HTML5, CSS3 (custom properties, grid, flexbox, animations) and vanilla JavaScript organized with ES Modules and classes. No JavaScript frameworks or libraries. ESLint is used to check the code.

## Project structure

```
my-personal-museum/
  index.html
  artwork.html
  collection.html
  css/styles.css
  js/        (one module for each API, the formatter, the gallery, the favorites, the menu and the pages)
  images/    (app icon and image placeholder)
```

## Run it locally

1. Clone the repository.
2. Open the folder in VS Code and start it with the Live Server extension (ES Modules need a server, not a double click).
3. Optional: run `npm install` and then `npm run lint` to check the code.

## Known limitations

- Many Met artworks have no public image, so by default only artworks with images are shown.
- The Met search returns up to 100 results per theme, and Load more works inside that list.
- The images come directly from the museums and are not optimized by this project, so the page weight grows when many images load.
- The Cleveland search only includes artworks that are free to use (CC0).

## Credits

- Artwork data and images: The Metropolitan Museum of Art Open Access and the Cleveland Museum of Art Open Access.
- Fonts: Playfair Display and Inter, from Google Fonts.
- App icon: designed for this project.
- Author: Gisela Casas - Final project WDD 330.