/**
 * main.mjs
 * Home page: search form and suggested themes.
 */

const searchForm = document.querySelector("#search-form");
const searchInput = document.querySelector("#search-input");
const themeButtons = document.querySelectorAll(".theme-button");
const statusMessage = document.querySelector("#status");

/**
 * Show a message to the user.
 * @param {string} message - The text to show
 */
function showStatus(message) {
  statusMessage.textContent = message;
}

/**
 * Check the search term and start the search.
 * @param {string} term - What the user wants to search
 */
function handleSearch(term) {
  const cleanTerm = term.trim();

  if (cleanTerm === "") {
    showStatus("Please type a theme to search.");
    searchInput.focus();
    return;
  }

  showStatus(`Searching for ${cleanTerm}...`);
  // Temporary: in the next card this will search both museums
  console.log("Search term:", cleanTerm);
}

// When the form is sent (button or Enter key)
searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  handleSearch(searchInput.value);
});

// When a suggested theme is clicked
for (const button of themeButtons) {
  button.addEventListener("click", () => {
    searchInput.value = button.dataset.theme;
    handleSearch(button.dataset.theme);
  });
}