// Group Model
// Represents a group of link cards in the speed dial

import { Card } from "./card.js";

export class Group {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.title = data.title || "New Group";
    this.cards = (data.cards || []).map((cardData) =>
      cardData instanceof Card ? cardData : Card.fromJSON(cardData)
    );
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
    this.order = data.order || 0;
    this.isActive = data.isActive !== undefined ? data.isActive : true;
    this.isCollapsed = data.isCollapsed || false;
  }

  // Generate unique ID for group
  generateId() {
    return `group_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Validate group data
  validate() {
    if (!this.title || this.title.trim().length === 0) {
      throw new Error("Group title is required");
    }

    // Validate all cards in the group
    for (const card of this.cards) {
      if (!(card instanceof Card)) {
        throw new Error("Invalid card object in group");
      }
      card.validate();
    }

    return true;
  }

  // Add card to group
  addCard(card) {
    if (!(card instanceof Card)) {
      card = Card.fromJSON(card);
    }

    card.validate();
    card.order = this.cards.length;
    this.cards.push(card);
    this.updatedAt = new Date().toISOString();

    return card;
  }

  // Remove card from group
  removeCard(cardId) {
    const index = this.cards.findIndex((card) => card.id === cardId);
    if (index !== -1) {
      const removedCard = this.cards.splice(index, 1)[0];
      this.reorderCards();
      this.updatedAt = new Date().toISOString();
      return removedCard;
    }
    return null;
  }

  // Get card by ID
  getCard(cardId) {
    return this.cards.find((card) => card.id === cardId);
  }

  // Update card in group
  updateCard(cardId, data) {
    const card = this.getCard(cardId);
    if (card) {
      card.update(data);
      this.updatedAt = new Date().toISOString();
      return card;
    }
    return null;
  }

  // Move card within group
  moveCard(cardId, newIndex) {
    const currentIndex = this.cards.findIndex((card) => card.id === cardId);
    if (currentIndex !== -1 && newIndex >= 0 && newIndex < this.cards.length) {
      const card = this.cards.splice(currentIndex, 1)[0];
      this.cards.splice(newIndex, 0, card);
      this.reorderCards();
      this.updatedAt = new Date().toISOString();
      return card;
    }
    return null;
  }

  // Reorder cards based on current array order
  reorderCards() {
    this.cards.forEach((card, index) => {
      card.order = index;
    });
  }

  // Get active cards only
  getActiveCards() {
    return this.cards.filter((card) => card.isActive);
  }

  // Get card count
  getCardCount() {
    return this.cards.length;
  }

  // Update group data
  update(data) {
    const allowedFields = ["title", "order", "isActive", "isCollapsed"];

    for (const [key, value] of Object.entries(data)) {
      if (allowedFields.includes(key)) {
        this[key] = value;
      }
    }

    this.updatedAt = new Date().toISOString();
    this.validate();
  }

  // Convert to plain object
  toJSON() {
    return {
      id: this.id,
      title: this.title,
      cards: this.cards.map((card) => card.toJSON()),
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      order: this.order,
      isActive: this.isActive,
      isCollapsed: this.isCollapsed,
    };
  }

  // Create from plain object
  static fromJSON(data) {
    return new Group(data);
  }

  // Create default group
  static createDefault() {
    return new Group({
      title: "My Links",
      cards: [Card.createDefault()],
    });
  }
}
