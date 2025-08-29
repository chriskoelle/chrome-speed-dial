// Favicon Component
// Handles favicon display using Chrome's built-in favicon API
import styles from "../styles/favicon.css" with { type: "css" };

class FaviconComponent extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.url = "";
    this.fallbackText = "";
    this.faviconUrl = "";
    this.isLoading = false;
  }

  static get observedAttributes() {
    return ["url", "fallback-text"];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      switch (name) {
        case "url":
          this.url = newValue;
          this.loadFavicon();
          break;
        case "fallback-text":
          this.fallbackText = newValue;
          this.render();
          break;
      }
    }
  }

  connectedCallback() {
    this.url = this.getAttribute("url") || "";
    this.fallbackText = this.getAttribute("fallback-text") || "";
    this.shadowRoot.adoptedStyleSheets = [styles];
    this.loadFavicon();
  }

  loadFavicon() {
    if (!this.url) {
      this.render();
      return;
    }

    this.isLoading = true;
    this.render();

    try {
      this.faviconUrl = this.getFaviconUrl(this.url);
    } catch (error) {
      console.warn("Failed to load favicon for:", this.url, error);
      this.faviconUrl = "";
    } finally {
      this.isLoading = false;
      this.render();
    }
  }

  getFaviconUrl(url, size = 64) {
    try {
      // Use Chrome's favicon API (URL is already normalized by Card model)
      const faviconUrl = new URL(chrome.runtime.getURL("/_favicon/"));
      faviconUrl.searchParams.set("pageUrl", url);
      faviconUrl.searchParams.set("size", size.toString());
      return faviconUrl.toString();
    } catch (error) {
      console.error("Error generating favicon URL:", error);
      return "";
    }
  }

  render() {
    if (this.isLoading) {
      this.shadowRoot.innerHTML = `
        <div class="favicon-container">
          <div class="loading"></div>
        </div>
      `;
      return;
    }

    // Always show favicon image (Chrome API always returns something)
    this.shadowRoot.innerHTML = `
      <div class="favicon-container">
        <img src="${this.faviconUrl}" alt="Favicon" class="favicon-img">
      </div>
    `;
  }
}

customElements.define("favicon-component", FaviconComponent);
