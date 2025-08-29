/**
 * Theme Manager - Handles theme persistence for the Chrome Speed Dial extension
 * This class manages saving and loading theme preferences
 */
class ThemeManager {
  constructor() {
    this.storageKey = "speed-dial-theme";
  }

  /**
   * Initialize the theme manager and load saved preference
   */
  async initialize() {
    try {
      const savedTheme = await this.loadThemePreference();
      if (savedTheme) {
        // Apply the saved theme
        document.documentElement.setAttribute("data-theme", savedTheme);
      } else {
        // No saved preference, use system theme
        const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
          .matches
          ? "dark"
          : "light";
        document.documentElement.setAttribute("data-theme", systemTheme);
      }
    } catch (error) {
      console.error("Failed to initialize ThemeManager:", error);
      // Fallback to light theme
      document.documentElement.setAttribute("data-theme", "light");
    }
  }

  /**
   * Load theme preference from storage
   */
  async loadThemePreference() {
    try {
      const stored = await chrome.storage.sync.get(this.storageKey);
      return stored[this.storageKey] || null;
    } catch (error) {
      console.error("Failed to load theme preference:", error);
      return null;
    }
  }

  /**
   * Save theme preference to storage
   */
  async saveThemePreference(theme) {
    if (theme !== "light" && theme !== "dark") {
      throw new Error('Invalid theme. Must be "light" or "dark"');
    }

    try {
      await chrome.storage.sync.set({
        [this.storageKey]: theme,
      });
    } catch (error) {
      console.error("Failed to save theme preference:", error);
    }
  }

  /**
   * Get current theme from document
   */
  getCurrentTheme() {
    return document.documentElement.getAttribute("data-theme") || "light";
  }

  /**
   * Set theme and save preference
   */
  async setTheme(theme) {
    if (theme !== "light" && theme !== "dark") {
      throw new Error('Invalid theme. Must be "light" or "dark"');
    }

    // Apply theme to document
    document.documentElement.setAttribute("data-theme", theme);

    // Save preference
    await this.saveThemePreference(theme);
  }
}

// Export for use in other modules
export default ThemeManager;
