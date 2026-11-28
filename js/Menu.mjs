/** Start the menu. Call this function once when the page loads. */
export function initMenu() {
  const button = document.querySelector("#menu-button");
  const nav = document.querySelector("#main-nav");
  const icon = button.querySelector(".menu-icon");

  /**
   * Open or close the menu.
   * @param {boolean} isOpen - true to open, false to close
   */
  function setMenu(isOpen) {
    nav.classList.toggle("open", isOpen);
    button.setAttribute("aria-expanded", String(isOpen));
    button.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
    // \u2715 is an X and \u2630 is the hamburger icon
    icon.textContent = isOpen ? "\u2715" : "\u2630";
  }

  // Click on the button: open if closed, close if open
  button.addEventListener("click", () => {
    const isOpen = button.getAttribute("aria-expanded") === "true";
    setMenu(!isOpen);
  });

  // Escape key closes the menu and returns the focus to the button
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("open")) {
      setMenu(false);
      button.focus();
    }
  });
}