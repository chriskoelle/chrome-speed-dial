// Card Component
// This component represents an individual link card with hover states
import styles from "../styles/card.css" with { type: "css" };

class Card extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.cardId = "";
    this.cardTitle = "";
    this.cardUrl = "";
  }

  connectedCallback() {
    this.cardId = this.getAttribute("id") || "";
    this.cardTitle = this.getAttribute("title") || "Untitled";
    this.cardUrl = this.getAttribute("url") || "";
    this.groupId = this.getAttribute("group-id") || "";

    this.shadowRoot.adoptedStyleSheets = [styles];
    this.render();
    this.attachEventListeners();
  }

  static get observedAttributes() {
    return ["id", "title", "url", "group-id"];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      switch (name) {
        case "id":
          this.cardId = newValue;
          break;
        case "title":
          this.cardTitle = newValue;
          break;
        case "url":
          this.cardUrl = newValue;
          break;
        case "group-id":
          this.groupId = newValue;
          break;
      }
      this.render();
      this.attachEventListeners();
    }
  }

  attachEventListeners() {
    const card = this.shadowRoot.querySelector(".card");

    if (card) {
      // Single delegated click handler for all card interactions
      card.addEventListener("click", (e) => {
        const target = e.target.closest("button");

        if (!target) return; // Not clicking a button

        if (target.classList.contains("edit-card-btn")) {
          this.editCard();
        }

        if (target.classList.contains("delete-card-btn")) {
          this.deleteCard();
        }

        e.preventDefault();
        e.stopPropagation();
        return false;
      });

      // Drag and drop functionality
      card.setAttribute("draggable", "true");
      card.addEventListener("dragstart", (e) => this.handleDragStart(e));
      card.addEventListener("dragend", (e) => this.handleDragEnd(e));
      card.addEventListener("dragover", (e) => this.handleDragOver(e));
      card.addEventListener("dragenter", (e) => this.handleDragEnter(e));
      card.addEventListener("dragleave", (e) => this.handleDragLeave(e));
      card.addEventListener("drop", (e) => this.handleDrop(e));
    }
  }

  editCard() {
    this.dispatchEvent(
      new CustomEvent("editCard", {
        detail: {
          groupId: this.groupId,
          cardId: this.cardId,
          title: this.cardTitle,
          url: this.cardUrl,
        },
        bubbles: true,
        composed: true,
      })
    );
  }

  deleteCard() {
    this.dispatchEvent(
      new CustomEvent("deleteCard", {
        detail: {
          groupId: this.groupId,
          cardId: this.cardId,
        },
        bubbles: true,
        composed: true,
      })
    );
  }

  // Drag and Drop Methods
  handleDragStart(e) {
    e.stopPropagation();
    this.classList.add("dragging");
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData(
      "text/plain",
      JSON.stringify({
        type: "card",
        cardId: this.cardId,
        cardTitle: this.cardTitle,
        cardUrl: this.cardUrl,
      })
    );
  }

  handleDragEnd(e) {
    e.stopPropagation();
    this.classList.remove("dragging");
    // Remove drag-over class from all cards
    document.querySelectorAll("card-component").forEach((card) => {
      card.classList.remove("drag-over");
    });
  }

  handleDragOver(e) {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = "move";
  }

  handleDragEnter(e) {
    e.preventDefault();
    e.stopPropagation();
    if (e.target.closest(".card")) {
      this.classList.add("drag-over");
    }
  }

  handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!e.target.closest(".card")) {
      this.classList.remove("drag-over");
    }
  }

  handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    this.classList.remove("drag-over");

    try {
      const data = JSON.parse(e.dataTransfer.getData("text/plain"));
      if (data.type === "card" && data.cardId !== this.cardId) {
        this.dispatchEvent(
          new CustomEvent("cardMoved", {
            detail: {
              sourceCardId: data.cardId,
              targetCardId: this.cardId,
              sourceData: data,
            },
            bubbles: true,
            composed: true,
          })
        );
      }
    } catch (error) {
      console.warn("Invalid drag data:", error);
    }
  }

  getCleanUrl() {
    try {
      const url = new URL(this.cardUrl);
      return url.origin + url.pathname;
    } catch (error) {
      // If URL parsing fails, return the original URL
      return this.cardUrl;
    }
  }

  render() {
    this.shadowRoot.innerHTML = `
      <a href="${
        this.cardUrl
      }" class="card" tabindex="0" rel="noopener noreferrer">
        <div class="card-actions">
          <button class="card-action-btn edit-card-btn" title="Edit card" type="button">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
            </svg>
          </button>
          <button class="card-action-btn delete-card-btn" title="Delete card" type="button">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
            </svg>
          </button>
        </div>

        <div class="card-icon">
          <favicon-component url="${this.cardUrl}" fallback-text="${
      this.cardTitle
    }"></favicon-component>
        </div>

        <h3 class="card-title">${this.cardTitle}</h3>
        <p class="card-url">${this.getCleanUrl()}</p>
      </a>
    `;
  }
}

customElements.define("card-component", Card);
