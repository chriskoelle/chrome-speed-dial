// Group Component
// This component represents a group of cards with a title
import styles from "../styles/group.css" with { type: "css" };

class Group extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.isEditingTitle = false;
    this.groupId = "";
    this.groupTitle = "";
    this.groupCards = [];
  }

  connectedCallback() {
    this.groupId = this.getAttribute("group-id") || "";
    this.groupTitle = this.getAttribute("group-title") || "Untitled Group";
    this.groupCards = JSON.parse(this.getAttribute("group-cards") || "[]");
    this.shadowRoot.adoptedStyleSheets = [styles];
    this.render();
    this.attachEventListeners();
  }

  static get observedAttributes() {
    return ["group-id", "group-title", "group-cards"];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      switch (name) {
        case "group-id":
          this.groupId = newValue;
          break;
        case "group-title":
          this.groupTitle = newValue;
          break;
        case "group-cards":
          this.groupCards = JSON.parse(newValue || "[]");
          break;
      }
      this.render();
      this.attachEventListeners();
    }
  }

  attachEventListeners() {
    const titleInput = this.shadowRoot.querySelector(".group-title-input");
    const editTitleBtn = this.shadowRoot.querySelector(".edit-title-btn");
    const deleteGroupBtn = this.shadowRoot.querySelector(".delete-group-btn");
    const addCardBtn = this.shadowRoot.querySelector(".add-card-btn");
    const group = this.shadowRoot.querySelector(".group");

    if (titleInput) {
      titleInput.addEventListener("blur", () => this.saveTitle());
      titleInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          this.saveTitle();
        } else if (e.key === "Escape") {
          this.cancelTitleEdit();
        }
      });
    }

    if (editTitleBtn) {
      editTitleBtn.addEventListener("click", () => this.startTitleEdit());
    }

    if (deleteGroupBtn) {
      deleteGroupBtn.addEventListener("click", () => this.deleteGroup());
    }

    if (addCardBtn) {
      addCardBtn.addEventListener("click", () => this.addCard());
    }

    // Drag and drop functionality for groups
    if (group) {
      group.setAttribute("draggable", "true");
      group.addEventListener("dragstart", (e) => this.handleDragStart(e));
      group.addEventListener("dragend", (e) => this.handleDragEnd(e));
      group.addEventListener("dragover", (e) => this.handleDragOver(e));
      group.addEventListener("dragenter", (e) => this.handleDragEnter(e));
      group.addEventListener("dragleave", (e) => this.handleDragLeave(e));
      group.addEventListener("drop", (e) => this.handleDrop(e));
    }
  }

  startTitleEdit() {
    this.isEditingTitle = true;
    this.render();
    this.attachEventListeners();

    const titleInput = this.shadowRoot.querySelector(".group-title-input");
    if (titleInput) {
      titleInput.focus();
      titleInput.select();
    }
  }

  saveTitle() {
    const titleInput = this.shadowRoot.querySelector(".group-title-input");
    if (titleInput) {
      const newTitle = titleInput.value.trim();

      if (newTitle && newTitle !== this.groupTitle) {
        this.groupTitle = newTitle;
        this.dispatchEvent(
          new CustomEvent("groupTitleChanged", {
            detail: { groupId: this.groupId, title: newTitle },
            bubbles: true,
            composed: true,
          })
        );
      }
    }
    this.isEditingTitle = false;
    this.render();
    this.attachEventListeners();
  }

  cancelTitleEdit() {
    this.isEditingTitle = false;
    this.render();
    this.attachEventListeners();
  }

  deleteGroup() {
    this.dispatchEvent(
      new CustomEvent("groupDeleted", {
        detail: { groupId: this.groupId },
        bubbles: true,
        composed: true,
      })
    );
  }

  addCard() {
    this.dispatchEvent(
      new CustomEvent("addCard", {
        detail: { groupId: this.groupId },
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
        type: "group",
        groupId: this.groupId,
        groupTitle: this.groupTitle,
      })
    );
  }

  handleDragEnd(e) {
    e.stopPropagation();
    this.classList.remove("dragging");
    // Remove drag-over class from all groups
    document.querySelectorAll("group-component").forEach((group) => {
      group.classList.remove("drag-over");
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
    if (e.target.closest(".group")) {
      this.classList.add("drag-over");
    }
  }

  handleDragLeave(e) {
    e.preventDefault();
    e.stopPropagation();
    if (!e.target.closest(".group")) {
      this.classList.remove("drag-over");
    }
  }

  handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    this.classList.remove("drag-over");

    try {
      const data = JSON.parse(e.dataTransfer.getData("text/plain"));

      if (data.type === "group" && data.groupId !== this.groupId) {
        // Group reordering
        this.dispatchEvent(
          new CustomEvent("groupMoved", {
            detail: {
              sourceGroupId: data.groupId,
              targetGroupId: this.groupId,
            },
            bubbles: true,
            composed: true,
          })
        );
      } else if (data.type === "card") {
        // Card dropped on group
        this.dispatchEvent(
          new CustomEvent("cardDroppedOnGroup", {
            detail: {
              cardId: data.cardId,
              targetGroupId: this.groupId,
              cardData: data,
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

  render() {
    const titleHtml = this.isEditingTitle
      ? `<input type="text" class="group-title-input" value="${this.groupTitle}" placeholder="Enter group title">`
      : `<h2 class="group-title">${this.groupTitle}</h2>`;

    const cardsHtml =
      this.groupCards
        .map(
          (card) => `
        <card-component
          id="${card.id}"
          title="${card.title || ""}"
          url="${card.url || ""}"
          group-id="${this.groupId}"
        ></card-component>
      `
        )
        .join("") +
      `
        <button class="add-card-btn">+ Add Card</button>
      `;

    this.shadowRoot.innerHTML = `
      <div class="group">
        <div class="group-header">
          ${titleHtml}
          <div class="group-actions">
            <button class="action-btn edit-title-btn" title="Edit group title">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>
              </svg>
            </button>
            <button class="action-btn delete-group-btn" title="Delete group">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
              </svg>
            </button>
          </div>
        </div>
        <div class="cards-grid">
          ${cardsHtml}
        </div>
      </div>
    `;
  }
}

customElements.define("group-component", Group);
