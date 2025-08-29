// Theme Toggle Component
// Provides a user-friendly toggle button for switching between light and dark themes

const css = `
  :host {
    display: inline-block;
  }

  .theme-toggle {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.5rem;
    border: 1px solid var(--border-primary);
    border-radius: 0.5rem;
    background: var(--surface-secondary);
    cursor: pointer;
    transition: all var(--transition-normal);
    color: var(--text-secondary);
    user-select: none;
    min-width: 2.5rem;
    height: 2.5rem;
  }

  .theme-toggle:hover {
    background: var(--surface-tertiary);
    border-color: var(--border-hover);
    color: var(--text-primary);
    transform: translateY(-1px);
    box-shadow: var(--shadow-md);
  }

  .theme-toggle:active {
    transform: translateY(0);
    box-shadow: var(--shadow-sm);
  }

  .theme-toggle:focus {
    outline: 2px solid var(--border-focus);
    outline-offset: 2px;
  }

  .theme-toggle:focus:not(:focus-visible) {
    outline: none;
  }



  .toggle-icon {
    width: 1.25rem;
    height: 1.25rem;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: transform var(--transition-normal);
  }

  .toggle-icon svg {
    width: 1rem;
    height: 1rem;
    fill: currentColor;
  }

  .light-icon svg {
    width: 1.25rem;
    height: 1.25rem;
  }

  .toggle-text {
    font-weight: 500;
  }

  /* Light theme icon */
  .light-icon {
    display: none;
  }

  /* Dark theme icon */
  .dark-icon {
    display: block;
  }

  /* Icon visibility controlled by JavaScript */
  .light-icon {
    display: none;
  }

  .dark-icon {
    display: block;
  }

  .light-icon.show {
    display: block;
  }

  .dark-icon.hide {
    display: none;
  }

    @media (max-width: 768px) {
    .theme-toggle {
      padding: 0.375rem;
      min-width: 2rem;
      height: 2rem;
    }

    .theme-toggle .toggle-icon {
      width: 1rem;
      height: 1rem;
    }

    .theme-toggle .toggle-icon svg {
      width: 0.875rem;
      height: 0.875rem;
    }
  }
`;

class ThemeToggle extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  connectedCallback() {
    this.render();
  }

  attachEventListeners() {
    const toggle = this.shadowRoot.querySelector(".theme-toggle");
    if (toggle) {
      toggle.addEventListener("click", () => this.toggleTheme());
      toggle.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.toggleTheme();
        }
      });
    }

    // Listen for theme changes from other sources (like themeManager)
    document.addEventListener("themeChanged", () => {
      this.updateToggleState();
    });

    // Listen for DOM attribute changes
    const observer = new MutationObserver(() => {
      this.updateToggleState();
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
  }

  toggleTheme() {
    // Get the current theme from the document element
    const currentTheme =
      document.documentElement.getAttribute("data-theme") || "light";
    const newTheme = currentTheme === "light" ? "dark" : "light";

    // Set the new theme on the document element
    document.documentElement.setAttribute("data-theme", newTheme);

    // Use the existing theme manager if available (for console logging)
    if (window.themeManager) {
      // Update the theme manager's internal state
      window.themeManager.setTheme(newTheme);
    }

    // Update the toggle state immediately
    this.updateToggleState();

    // Dispatch custom event for other components to listen to
    this.dispatchEvent(
      new CustomEvent("themeChanged", {
        detail: { theme: newTheme },
        bubbles: true,
        composed: true,
      })
    );
  }

  getCurrentTheme() {
    // Access the document element directly (this should work from shadow DOM)
    return document.documentElement.getAttribute("data-theme") || "light";
  }

  updateToggleState() {
    const currentTheme = this.getCurrentTheme();
    const isDark = currentTheme === "dark";
    const button = this.shadowRoot.querySelector(".theme-toggle");
    const lightIcon = this.shadowRoot.querySelector(".light-icon");
    const darkIcon = this.shadowRoot.querySelector(".dark-icon");

    if (button) {
      // Update ARIA attributes
      button.setAttribute(
        "title",
        `Switch to ${isDark ? "light" : "dark"} theme`
      );
      button.setAttribute("aria-pressed", isDark.toString());
    }

    // Update icon visibility
    if (lightIcon && darkIcon) {
      if (isDark) {
        lightIcon.classList.add("show");
        darkIcon.classList.add("hide");
      } else {
        lightIcon.classList.remove("show");
        darkIcon.classList.remove("hide");
      }
    }
  }

  render() {
    // Only render once - the CSS handles the icon switching based on data-theme
    if (!this.shadowRoot.innerHTML) {
      this.shadowRoot.innerHTML = `
      <style>${css}</style>
      <button class="theme-toggle"
              type="button"
              aria-pressed="false"
              aria-label="Dark mode on"
              title="Switch theme">
        <div class="toggle-icon">
          <!-- Sun icon for light theme -->
          <svg class="light-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2.25a.75.75 0 01.75.75v2.25a.75.75 0 01-1.5 0V3a.75.75 0 01.75-.75zM7.5 12a4.5 4.5 0 119 0 4.5 4.5 0 01-9 0zM18.894 6.166a.75.75 0 00-1.06-1.06l-1.591 1.59a.75.75 0 101.06 1.061l1.591-1.59zM21.75 12a.75.75 0 01-.75.75h-2.25a.75.75 0 010-1.5H21a.75.75 0 01.75.75zM17.834 18.894a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 10-1.061 1.06l1.59 1.591zM12 18a.75.75 0 01.75.75V21a.75.75 0 01-1.5 0v-2.25A.75.75 0 0112 18zM7.758 17.303a.75.75 0 00-1.061-1.06l-1.591 1.59a.75.75 0 001.06 1.061l1.591-1.59zM6 12a.75.75 0 01-.75.75H3a.75.75 0 010-1.5h2.25A.75.75 0 016 12zM6.697 7.757a.75.75 0 001.06-1.06l-1.59-1.591a.75.75 0 00-1.061 1.06l1.59 1.591z"/>
          </svg>
          <!-- Moon icon for dark theme -->
          <svg class="dark-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9.528 1.718a.75.75 0 01.162.819A8.97 8.97 0 009 6a9 9 0 009 9 8.97 8.97 0 003.463-.69.75.75 0 01.981.98 10.503 10.503 0 01-9.694 6.46c-5.799 0-10.5-4.701-10.5-10.5 0-4.368 2.667-8.112 6.46-9.694a.75.75 0 01.818.162z"/>
          </svg>
        </div>
      </button>
    `;

      this.attachEventListeners();
    }

    this.updateToggleState();
  }
}

customElements.define("theme-toggle", ThemeToggle);
