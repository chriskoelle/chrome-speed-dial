// Speed Dial Data Model
// Main container for all speed dial data including groups and settings

import { Group } from "./group.js";

export class SpeedDialData {
  constructor(data = {}) {
    this.groups = (data.groups || []).map((groupData) =>
      groupData instanceof Group ? groupData : Group.fromJSON(groupData)
    );
    this.version = data.version || "1.0";
    this.lastModified = data.lastModified || new Date().toISOString();
    this.settings = data.settings || this.getDefaultSettings();
  }

  // Get default settings
  getDefaultSettings() {
    return {
      theme: "light",
      layout: "grid",
      cardsPerRow: 12,
      autoBackup: true,
      showFavicons: true,
      showUrls: true,
      enableDragDrop: true,
    };
  }

  // Validate all data
  validate() {
    if (!Array.isArray(this.groups)) {
      throw new Error("Groups must be an array");
    }

    // Validate all groups
    for (const group of this.groups) {
      if (!(group instanceof Group)) {
        throw new Error("Invalid group object");
      }
      group.validate();
    }

    return true;
  }

  // Add group
  addGroup(group) {
    if (!(group instanceof Group)) {
      group = Group.fromJSON(group);
    }

    group.validate();
    group.order = this.groups.length;
    this.groups.push(group);
    this.lastModified = new Date().toISOString();

    return group;
  }

  // Remove group
  removeGroup(groupId) {
    const index = this.groups.findIndex((group) => group.id === groupId);
    if (index !== -1) {
      const removedGroup = this.groups.splice(index, 1)[0];
      this.reorderGroups();
      this.lastModified = new Date().toISOString();
      return removedGroup;
    }
    return null;
  }

  // Get group by ID
  getGroup(groupId) {
    return this.groups.find((group) => group.id === groupId);
  }

  // Update group
  updateGroup(groupId, data) {
    const group = this.getGroup(groupId);
    if (group) {
      group.update(data);
      this.lastModified = new Date().toISOString();
      return group;
    }
    return null;
  }

  // Move group
  moveGroup(groupId, newIndex) {
    const currentIndex = this.groups.findIndex((group) => group.id === groupId);
    if (currentIndex !== -1 && newIndex >= 0 && newIndex < this.groups.length) {
      const group = this.groups.splice(currentIndex, 1)[0];
      this.groups.splice(newIndex, 0, group);
      this.reorderGroups();
      this.lastModified = new Date().toISOString();
      return group;
    }
    return null;
  }

  // Reorder groups based on current array order
  reorderGroups() {
    this.groups.forEach((group, index) => {
      group.order = index;
    });
  }

  // Get active groups only
  getActiveGroups() {
    return this.groups.filter((group) => group.isActive);
  }

  // Get total card count across all groups
  getTotalCardCount() {
    return this.groups.reduce(
      (total, group) => total + group.getCardCount(),
      0
    );
  }

  // Find card across all groups
  findCard(cardId) {
    for (const group of this.groups) {
      const card = group.getCard(cardId);
      if (card) {
        return { card, group };
      }
    }
    return null;
  }

  // Move card between groups
  moveCard(cardId, targetGroupId) {
    const result = this.findCard(cardId);
    if (!result) return null;

    const { card, group: sourceGroup } = result;
    const targetGroup = this.getGroup(targetGroupId);

    if (!targetGroup || sourceGroup.id === targetGroupId) return null;

    // Remove from source group
    sourceGroup.removeCard(cardId);

    // Add to target group
    targetGroup.addCard(card);

    this.lastModified = new Date().toISOString();
    return card;
  }

  // Update settings
  updateSettings(newSettings) {
    this.settings = { ...this.settings, ...newSettings };
    this.lastModified = new Date().toISOString();
  }

  // Convert to plain object
  toJSON() {
    return {
      groups: this.groups.map((group) => group.toJSON()),
      version: this.version,
      lastModified: this.lastModified,
      settings: this.settings,
    };
  }

  // Create from plain object
  static fromJSON(data) {
    return new SpeedDialData(data);
  }

  // Create default data structure
  static createDefault() {
    return new SpeedDialData({
      groups: [Group.createDefault()],
    });
  }

  // Validate data structure
  static validateData(data) {
    try {
      const speedDialData = SpeedDialData.fromJSON(data);
      speedDialData.validate();
      return true;
    } catch (error) {
      console.error("Data validation failed:", error);
      return false;
    }
  }
}
