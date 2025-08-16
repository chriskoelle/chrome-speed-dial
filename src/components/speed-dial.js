// Speed Dial Main Component
// This component serves as the main container for the speed dial interface

import { storageManager, STORAGE_KEYS } from "../utils/storage.js";
import { Card } from "../models/card.js";
import { Group } from "../models/group.js";
import { SpeedDialData } from "../models/speed-dial-data.js";

const css = `
  :host {
    display: block;
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    outline: none;
  }

  .speed-dial {
    width: 100%;
    height: calc(100vh - 4rem);
    padding: 2rem;
    box-sizing: border-box;
    max-width: 100%;
    overflow-x: hidden;
    overflow-y: auto;
    outline: none;
  }

  .groups-container {
    display: flex;
    flex-direction: column;
    gap: 2rem;
    width: 100%;
    max-width: 104rem;
    margin: auto;
    outline: none;
  }

  .empty-state {
    text-align: center;
    padding: 4rem 2rem;
    color: #666;
    font-size: 1.2rem;
    max-width: 100%;
  }

  .empty-state h2 {
    margin-bottom: 1rem;
    color: #202124;
    font-size: 1.5rem;
  }

  .empty-state p {
    margin-bottom: 2rem;
    color: #5f6368;
    font-size: 1rem;
  }

  .add-group-btn {
    background: none;
    border: 0;
    color: #4285f4;
    padding: 0.75rem 1rem;
    border-radius: 0.5rem;
    font-size: 0.875rem;
    cursor: pointer;
    font-weight: 500;
    height: 3rem;
    display: grid;
    place-items: center;
    align-self: center;
  }

  .add-group-btn:hover {
    text-decoration: underline;
  }

  .add-group-btn:focus {
    outline: 2px solid #4285f4;
    outline-offset: 2px;
  }

  .loading {
    text-align: center;
    padding: 2rem;
    color: #666;
    font-size: 1rem;
  }

  .error {
    text-align: center;
    padding: 1.5rem;
    color: #ea4335;
    background: #fce8e6;
    border-radius: 0.5rem;
    margin: 1rem 0;
    font-size: 0.875rem;
  }
`;

class SpeedDial extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.groups = [];
    this.isLoading = true;
    this.error = null;
    this.modal = null;
  }

  connectedCallback() {
    this.render();
    this.loadData();
    this.createModal();
    this.attachEventListeners();
  }

  async loadData() {
    try {
      this.isLoading = true;
      this.render();

      // Load data with retry mechanism
      const savedData = await this.loadDataWithRetry();

      if (savedData && Array.isArray(savedData)) {
        // Validate and convert saved data to Group instances
        this.groups = await this.validateAndConvertData(savedData);
      } else {
        // Create default data if no data exists
        this.groups = this.createDefaultData();
        await this.saveData();
      }

      // Validate data integrity after loading
      await this.validateDataIntegrity();

      this.isLoading = false;
      this.error = null;
      this.render();

      // Dispatch loaded event
      this.dispatchEvent(
        new CustomEvent("dataLoaded", {
          detail: { groups: this.groups },
          bubbles: true,
          composed: true,
        })
      );
    } catch (error) {
      console.error("Error loading speed dial data:", error);
      this.isLoading = false;
      this.error = "Failed to load your speed dial data";
      this.render();

      // Try to recover with default data
      await this.recoverWithDefaultData();
    }
  }

  async loadDataWithRetry(maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await storageManager.load(STORAGE_KEYS.GROUPS);
      } catch (error) {
        console.warn(`Data load attempt ${attempt} failed:`, error);
        if (attempt === maxRetries) {
          throw error;
        }
        // Wait before retry (exponential backoff)
        await new Promise((resolve) =>
          setTimeout(resolve, Math.pow(2, attempt) * 100)
        );
      }
    }
  }

  async validateAndConvertData(savedData) {
    const validatedGroups = [];

    for (const groupData of savedData) {
      try {
        // Validate group data structure
        if (!groupData || typeof groupData !== "object") {
          console.warn("Invalid group data found, skipping:", groupData);
          continue;
        }

        // Convert to Group instance with validation
        const group = Group.fromJSON(groupData);
        group.validate();

        validatedGroups.push(group);
      } catch (error) {
        console.warn("Failed to validate group data, skipping:", error);
        // Continue with other groups instead of failing completely
      }
    }

    // Ensure at least one group exists
    if (validatedGroups.length === 0) {
      console.warn("No valid groups found, creating default");
      return this.createDefaultData();
    }

    return validatedGroups;
  }

  createDefaultData() {
    const defaultGroup = new Group({
      title: "Test Links",
      cards: [
        new Card({
          title: "Google",
          url: "https://google.com",
        }),
        new Card({
          title: "GitHub",
          url: "https://github.com",
        }),
        new Card({
          title: "Stack Overflow",
          url: "https://stackoverflow.com",
        }),
        new Card({
          title: "Example",
          url: "https://example.com",
        }),
      ],
    });
    return [defaultGroup];
  }

  async validateDataIntegrity() {
    try {
      // Validate all groups
      for (const group of this.groups) {
        group.validate();
      }

      // Check for duplicate IDs
      const groupIds = this.groups.map((g) => g.id);
      const uniqueGroupIds = new Set(groupIds);
      if (groupIds.length !== uniqueGroupIds.size) {
        console.warn("Duplicate group IDs detected, fixing...");
        this.fixDuplicateIds();
      }

      // Validate card IDs within groups
      for (const group of this.groups) {
        const cardIds = group.cards.map((c) => c.id);
        const uniqueCardIds = new Set(cardIds);
        if (cardIds.length !== uniqueCardIds.size) {
          console.warn("Duplicate card IDs detected in group, fixing...");
          this.fixDuplicateCardIds(group);
        }
      }
    } catch (error) {
      console.error("Data integrity validation failed:", error);
      throw error;
    }
  }

  fixDuplicateIds() {
    const seenIds = new Set();
    for (const group of this.groups) {
      if (seenIds.has(group.id)) {
        group.id = group.generateId();
      }
      seenIds.add(group.id);
    }
  }

  fixDuplicateCardIds(group) {
    const seenIds = new Set();
    for (const card of group.cards) {
      if (seenIds.has(card.id)) {
        card.id = card.generateId();
      }
      seenIds.add(card.id);
    }
  }

  async recoverWithDefaultData() {
    try {
      console.log("Attempting to recover with default data...");
      this.groups = this.createDefaultData();
      await this.saveData();
      this.error = null;
      this.render();
    } catch (error) {
      console.error("Recovery failed:", error);
      this.error = "Failed to recover data. Please refresh the page.";
    }
  }

  async saveData() {
    try {
      // Validate data before saving
      await this.validateDataIntegrity();

      // Convert Group instances to JSON for storage
      const groupsData = this.groups.map((group) => group.toJSON());

      // Save with retry mechanism
      await this.saveDataWithRetry(groupsData);

      // Clear any previous save errors
      if (this.error && this.error.includes("save")) {
        this.error = null;
        this.render();
      }

      // Dispatch saved event
      this.dispatchEvent(
        new CustomEvent("dataSaved", {
          detail: { groups: this.groups },
          bubbles: true,
          composed: true,
        })
      );
    } catch (error) {
      console.error("Error saving speed dial data:", error);
      this.error = "Failed to save your changes";
      this.render();

      // Dispatch save error event
      this.dispatchEvent(
        new CustomEvent("dataSaveError", {
          detail: { error },
          bubbles: true,
          composed: true,
        })
      );
    }
  }

  async saveDataWithRetry(data, maxRetries = 3) {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        await storageManager.save(STORAGE_KEYS.GROUPS, data);
        return;
      } catch (error) {
        console.warn(`Data save attempt ${attempt} failed:`, error);
        if (attempt === maxRetries) {
          throw error;
        }
        // Wait before retry (exponential backoff)
        await new Promise((resolve) =>
          setTimeout(resolve, Math.pow(2, attempt) * 100)
        );
      }
    }
  }

  addGroup(title = "New Group") {
    const newGroup = new Group({
      title: title,
      cards: [],
    });

    // Add to the end of groups array
    this.groups.push(newGroup);
    this.saveData();
    this.render();

    return newGroup;
  }

  updateGroup(groupId, updates) {
    const group = this.groups.find((g) => g.id === groupId);
    if (group) {
      group.update(updates);
      this.saveData();
      this.render();
    }
  }

  deleteGroup(groupId, options = {}) {
    const groupIndex = this.groups.findIndex((g) => g.id === groupId);
    if (groupIndex !== -1) {
      // Don't delete if it's the last group
      if (this.groups.length > 1) {
        const deletedGroup = this.groups[groupIndex];

        // Handle cards in the deleted group
        if (options.moveCardsTo && options.moveCardsTo !== groupId) {
          console.log(
            "Attempting to move cards to group:",
            options.moveCardsTo
          );
          const targetGroup = this.groups.find(
            (g) => g.id === options.moveCardsTo
          );
          console.log("Found target group:", targetGroup);
          console.log("Cards to move:", deletedGroup.cards.length);

          if (targetGroup && deletedGroup.cards.length > 0) {
            console.log("Moving cards to target group...");
            // Move all cards to target group
            deletedGroup.cards.forEach((card) => {
              console.log("Moving card:", card.title);
              targetGroup.addCard(card);
            });
            console.log("Cards moved successfully");
          } else {
            console.log("No target group found or no cards to move");
          }
        }
        // If no move option specified, cards are deleted with the group

        this.groups.splice(groupIndex, 1);
        this.saveData();
        this.render();

        return deletedGroup;
      }
    }
    return null;
  }

  addCard(groupId, card) {
    const group = this.groups.find((g) => g.id === groupId);
    if (group) {
      const newCard = new Card(card);
      group.addCard(newCard);
      this.saveData();
      this.render();
    }
  }

  updateCard(groupId, cardId, updates) {
    const group = this.groups.find((g) => g.id === groupId);
    if (group) {
      const updatedCard = group.updateCard(cardId, updates);
      if (updatedCard) {
        this.saveData();
        this.render();
      }
    }
  }

  deleteCard(groupId, cardId) {
    const group = this.groups.find((g) => g.id === groupId);
    if (group) {
      const removedCard = group.removeCard(cardId);
      if (removedCard) {
        this.saveData();
        this.render();
      }
    }
  }

  // Additional Group CRUD Operations
  getGroup(groupId) {
    return this.groups.find((g) => g.id === groupId);
  }

  getAllGroups() {
    return [...this.groups];
  }

  getActiveGroups() {
    return this.groups.filter((group) => group.isActive);
  }

  moveGroup(groupId, newIndex) {
    const currentIndex = this.groups.findIndex((g) => g.id === groupId);
    if (currentIndex !== -1 && newIndex >= 0 && newIndex < this.groups.length) {
      const group = this.groups.splice(currentIndex, 1)[0];
      this.groups.splice(newIndex, 0, group);
      this.saveData();
      this.render();
      return group;
    }
    return null;
  }

  duplicateGroup(groupId) {
    const sourceGroup = this.getGroup(groupId);
    if (sourceGroup) {
      const duplicatedGroup = new Group({
        title: `${sourceGroup.title} (Copy)`,
        cards: sourceGroup.cards.map((card) => new Card(card.toJSON())),
      });

      this.groups.push(duplicatedGroup);
      this.saveData();
      this.render();
      return duplicatedGroup;
    }
    return null;
  }

  getGroupCardCount(groupId) {
    const group = this.getGroup(groupId);
    return group ? group.getCardCount() : 0;
  }

  getTotalCardCount() {
    return this.groups.reduce(
      (total, group) => total + group.getCardCount(),
      0
    );
  }

  // Data Management Utilities
  async exportData() {
    try {
      const exportData = {
        version: "1.0",
        timestamp: new Date().toISOString(),
        groups: this.groups.map((group) => group.toJSON()),
        metadata: {
          totalGroups: this.groups.length,
          totalCards: this.getTotalCardCount(),
          exportDate: new Date().toISOString(),
        },
      };

      return exportData;
    } catch (error) {
      console.error("Export failed:", error);
      throw error;
    }
  }

  async importData(importData) {
    try {
      if (!importData || !importData.groups) {
        throw new Error("Invalid import data format");
      }

      // Validate imported data
      const validatedGroups = await this.validateAndConvertData(
        importData.groups
      );

      // Replace current data
      this.groups = validatedGroups;

      // Save imported data
      await this.saveData();

      // Dispatch import event
      this.dispatchEvent(
        new CustomEvent("dataImported", {
          detail: { groups: this.groups },
          bubbles: true,
          composed: true,
        })
      );

      return true;
    } catch (error) {
      console.error("Import failed:", error);
      throw error;
    }
  }

  async clearAllData() {
    try {
      this.groups = this.createDefaultData();
      await this.saveData();

      // Dispatch clear event
      this.dispatchEvent(
        new CustomEvent("dataCleared", {
          detail: { groups: this.groups },
          bubbles: true,
          composed: true,
        })
      );

      return true;
    } catch (error) {
      console.error("Clear data failed:", error);
      throw error;
    }
  }

  getDataStats() {
    return {
      totalGroups: this.groups.length,
      totalCards: this.getTotalCardCount(),
      activeGroups: this.getActiveGroups().length,
      lastModified:
        this.groups.length > 0
          ? Math.max(...this.groups.map((g) => new Date(g.updatedAt).getTime()))
          : new Date().getTime(),
    };
  }

  // Modal Management
  createModal() {
    // Create modal element if it doesn't exist
    if (!this.modal) {
      console.log("Creating new modal instance");
      this.modal = document.createElement("modal-component");
      document.body.appendChild(this.modal);
    } else {
      console.log("Modal already exists, reusing existing instance");
    }
  }

  showAddCardModal(groupId) {
    if (!this.modal) {
      this.createModal();
    }

    this.modal.show(
      "add-card",
      {},
      {
        onSave: (data) => this.handleAddCardSave(groupId, data),
        onCancel: () => this.handleModalCancel(),
      }
    );
  }

  showEditCardModal(groupId, cardId) {
    if (!this.modal) {
      this.createModal();
    }

    const group = this.getGroup(groupId);
    const card = group ? group.getCard(cardId) : null;

    if (!card) {
      console.error("Card not found for editing");
      return;
    }

    this.modal.show(
      "edit-card",
      {
        title: card.title,
        url: card.url,
      },
      {
        onSave: (data) => this.handleEditCardSave(groupId, cardId, data),
        onCancel: () => this.handleModalCancel(),
      }
    );
  }

  showAddGroupModal() {
    if (!this.modal) {
      this.createModal();
    }

    this.modal.show(
      "add-group",
      {},
      {
        onSave: (data) => this.handleAddGroupSave(data),
        onCancel: () => this.handleModalCancel(),
      }
    );
  }

  handleAddCardSave(groupId, data) {
    try {
      // Create new card with trimmed data
      const newCard = new Card({
        title: data.title.trim(),
        url: data.url.trim(),
      });

      // Validate using the Card model's validation method
      newCard.validate();

      // Normalize URL before adding
      newCard.normalizeUrl();

      // Add card to group
      this.addCard(groupId, newCard);

      // Hide modal
      this.modal.hide();

      console.log("Card added successfully:", newCard);
    } catch (error) {
      console.error("Error adding card:", error);
      // Show error in modal
      this.modal.showFormError(error.message);
    }
  }

  handleAddGroupSave(data) {
    try {
      // Validate the group title
      const title = data.title.trim();
      if (!title) {
        throw new Error("Group title is required");
      }

      // Create new group
      const newGroup = new Group({
        title: title,
        cards: [],
      });

      // Add group to the end of groups array
      this.groups.push(newGroup);
      this.saveData();
      this.render();

      // Hide modal
      this.modal.hide();

      console.log("Group added successfully:", newGroup);
    } catch (error) {
      console.error("Error adding group:", error);
      // Show error in modal
      this.modal.showFormError(error.message);
    }
  }

  handleEditCardSave(groupId, cardId, data) {
    try {
      // Create a temporary card to validate the data
      const tempCard = new Card({
        title: data.title.trim(),
        url: data.url.trim(),
      });

      // Validate using the Card model's validation method
      tempCard.validate();

      // Update card with validated data
      this.updateCard(groupId, cardId, {
        title: tempCard.title,
        url: tempCard.normalizeUrl(), // Normalize URL (add protocol if needed)
      });

      // Hide modal
      this.modal.hide();

      console.log("Card updated successfully");
    } catch (error) {
      console.error("Error updating card:", error);
      // Show error in modal
      this.modal.showFormError(error.message);
    }
  }

  handleDeleteCard(groupId, cardId) {
    const group = this.getGroup(groupId);
    const card = group ? group.getCard(cardId) : null;

    if (!card) {
      console.error("Card not found for deletion");
      return;
    }

    this.showDeleteCardModal(groupId, cardId, card.title);
  }

  handleGroupTitleChange(groupId, newTitle) {
    try {
      const group = this.getGroup(groupId);
      if (!group) {
        console.error("Group not found for title update");
        return;
      }

      // Update the group title
      this.updateGroup(groupId, { title: newTitle });
      console.log(`Group title updated to: "${newTitle}"`);
    } catch (error) {
      console.error("Error updating group title:", error);
    }
  }

  handleDeleteGroup(groupId) {
    const group = this.getGroup(groupId);

    if (!group) {
      console.error("Group not found for deletion");
      return;
    }

    // Don't allow deletion of the last group
    if (this.groups.length <= 1) {
      this.showErrorModal(
        "Cannot delete the last group. Please create another group first."
      );
      return;
    }

    // If group has no cards, delete directly without confirmation
    if (group.cards.length === 0) {
      this.deleteGroup(groupId);
      console.log(`Group "${group.title}" deleted (no cards)`);
      return;
    }

    this.showDeleteGroupModal(groupId);
  }

  showDeleteGroupModal(groupId) {
    if (!this.modal) {
      this.createModal();
    }

    const group = this.getGroup(groupId);
    const cardCount = group.getCardCount();
    const availableGroups = this.groups.filter((g) => g.id !== groupId);

    this.modal.show(
      "delete-group",
      {
        groupTitle: group.title,
        cardCount: cardCount,
        availableGroups: availableGroups,
      },
      {
        onSave: (data) => this.handleDeleteGroupSave(groupId, data),
        onCancel: () => this.handleModalCancel(),
      }
    );
  }

  showErrorModal(message) {
    if (!this.modal) {
      this.createModal();
    }

    this.modal.show(
      "error",
      {
        message: message,
      },
      {
        onSave: () => this.handleModalCancel(),
        onCancel: () => this.handleModalCancel(),
      }
    );
  }

  showDeleteCardModal(groupId, cardId, cardTitle) {
    if (!this.modal) {
      this.createModal();
    }

    this.modal.show(
      "delete-card",
      {
        cardTitle: cardTitle,
      },
      {
        onSave: () => {
          this.deleteCard(groupId, cardId);
          console.log("Card deleted successfully:", cardTitle);
          this.handleModalCancel();
        },
        onCancel: () => this.handleModalCancel(),
      }
    );
  }

  handleDeleteGroupSave(groupId, data) {
    console.log("=== handleDeleteGroupSave ===");
    console.log("groupId:", groupId);
    console.log("data:", data);

    const group = this.getGroup(groupId);

    if (!group) {
      console.error("Group not found for deletion, groupId:", groupId);
      return;
    }

    const groupTitle = group.title; // Store the title before deletion
    const cardCount = group.cards.length; // Store card count before deletion

    console.log("Group to delete:", groupTitle);
    console.log("Card count:", cardCount);
    console.log("cardAction:", data.cardAction);
    console.log("targetGroup:", data.targetGroup);

    if (data.cardAction === "move" && data.targetGroup) {
      console.log("Moving cards to target group:", data.targetGroup);
      // Move cards to target group
      this.deleteGroup(groupId, { moveCardsTo: data.targetGroup });
      console.log(
        `Group "${groupTitle}" deleted, ${cardCount} cards moved to target group`
      );
    } else {
      console.log("Deleting group and all cards");
      // Delete group and all cards
      this.deleteGroup(groupId);
      console.log(`Group "${groupTitle}" and all ${cardCount} cards deleted`);
    }
  }

  handleModalCancel() {
    if (this.modal) {
      this.modal.hide();
    }
  }

  // Drag and Drop Handling Methods
  handleCardMove(detail) {
    const { sourceCardId, targetCardId } = detail;

    // Find source and target cards
    let sourceGroup = null;
    let targetGroup = null;
    let sourceCardIndex = -1;
    let targetCardIndex = -1;

    for (const group of this.groups) {
      const cardIndex = group.cards.findIndex((c) => c.id === sourceCardId);
      if (cardIndex !== -1) {
        sourceGroup = group;
        sourceCardIndex = cardIndex;
      }

      const targetIndex = group.cards.findIndex((c) => c.id === targetCardId);
      if (targetIndex !== -1) {
        targetGroup = group;
        targetCardIndex = targetIndex;
      }
    }

    if (sourceGroup && targetGroup) {
      const sourceCard = sourceGroup.cards[sourceCardIndex];

      // Remove from source
      sourceGroup.removeCard(sourceCardId);

      // Insert at target position
      if (sourceGroup === targetGroup) {
        // Same group - reorder
        targetGroup.cards.splice(targetCardIndex, 0, sourceCard);
        targetGroup.reorderCards();
      } else {
        // Different group - move to target group
        targetGroup.cards.splice(targetCardIndex, 0, sourceCard);
        targetGroup.reorderCards();
      }

      this.saveData();
      this.render();
    }
  }

  handleGroupMove(detail) {
    const { sourceGroupId, targetGroupId } = detail;

    const sourceIndex = this.groups.findIndex((g) => g.id === sourceGroupId);
    const targetIndex = this.groups.findIndex((g) => g.id === targetGroupId);

    if (sourceIndex !== -1 && targetIndex !== -1) {
      this.moveGroup(sourceGroupId, targetIndex);
    }
  }

  handleCardDropOnGroup(detail) {
    const { cardId, targetGroupId } = detail;

    // Find source group and card
    let sourceGroup = null;
    let sourceCard = null;

    for (const group of this.groups) {
      const card = group.getCard(cardId);
      if (card) {
        sourceGroup = group;
        sourceCard = card;
        break;
      }
    }

    const targetGroup = this.groups.find((g) => g.id === targetGroupId);

    if (sourceGroup && targetGroup && sourceGroup.id !== targetGroupId) {
      // Remove from source group
      sourceGroup.removeCard(cardId);

      // Add to target group
      targetGroup.addCard(sourceCard);

      this.saveData();
      this.render();
    }
  }

  attachEventListeners() {
    // Prevent duplicate event listeners by checking if they're already attached
    if (this._eventListenersAttached) {
      return;
    }

    this.addEventListener("groupTitleChanged", (event) => {
      this.handleGroupTitleChange(event.detail.groupId, event.detail.title);
    });

    this.addEventListener("groupDeleted", (event) => {
      this.handleDeleteGroup(event.detail.groupId);
    });

    this.addEventListener("addCard", (event) => {
      this.showAddCardModal(event.detail.groupId);
    });

    this.addEventListener("editCard", (event) => {
      this.showEditCardModal(event.detail.groupId, event.detail.cardId);
    });

    this.addEventListener("deleteCard", (event) => {
      this.handleDeleteCard(event.detail.groupId, event.detail.cardId);
    });

    // Drag and drop event handlers
    this.addEventListener("cardMoved", (event) => {
      this.handleCardMove(event.detail);
    });

    this.addEventListener("groupMoved", (event) => {
      this.handleGroupMove(event.detail);
    });

    this.addEventListener("cardDroppedOnGroup", (event) => {
      this.handleCardDropOnGroup(event.detail);
    });

    // Add group button event listeners
    this.shadowRoot.addEventListener("click", (event) => {
      const target = event.target;
      if (
        target.matches(
          '[data-action="add-group"], [data-action="add-first-group"]'
        )
      ) {
        this.showAddGroupModal();
      }
    });

    this._eventListenersAttached = true;
  }

  render() {
    if (this.isLoading) {
      this.shadowRoot.innerHTML = `
        <style>${css}</style>
        <div class="speed-dial">
          <div class="loading">Loading your speed dial...</div>
        </div>
      `;
      return;
    }

    if (this.error) {
      this.shadowRoot.innerHTML = `
        <style>${css}</style>
        <div class="speed-dial">
          <div class="error">${this.error}</div>
        </div>
      `;
      return;
    }

    const groupsHtml =
      this.groups.length > 0
        ? this.groups
            .map(
              (group) => `
          <group-component
            group-id="${group.id}"
            group-title="${group.title}"
            group-cards='${JSON.stringify(group.cards)}'
          ></group-component>
        `
            )
            .join("")
        : `
          <div class="empty-state">
            <h2>Welcome to Speed Dial!</h2>
            <p>Get started by creating your first group of links.</p>
            <button class="add-group-btn" data-action="add-first-group">
              Add Your First Group
            </button>
          </div>
        `;

    this.shadowRoot.innerHTML = `
      <style>${css}</style>

      <div class="speed-dial">
        <div class="groups-container">
          ${groupsHtml}
          ${
            this.groups.length > 0
              ? `
            <button class="add-group-btn" data-action="add-group">
              + Add Group
            </button>
          `
              : ""
          }
        </div>
      </div>
    `;
  }

  initialize() {
    console.log("Speed Dial component initialized");
    // Component is already initialized in connectedCallback
  }
}

customElements.define("speed-dial-component", SpeedDial);
