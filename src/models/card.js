// Card Model
// Represents a single link card in the speed dial

export class Card {
  constructor(data = {}) {
    this.id = data.id || this.generateId();
    this.title = data.title || "";
    this.url = data.url || "";
    this.favicon = data.favicon || null;
    this.createdAt = data.createdAt || new Date().toISOString();
    this.updatedAt = data.updatedAt || new Date().toISOString();
    this.order = data.order || 0;
    this.isActive = data.isActive !== undefined ? data.isActive : true;
  }

  // Generate unique ID for card
  generateId() {
    return `card_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // Validate card data
  validate() {
    if (!this.title || this.title.trim().length === 0) {
      throw new Error("Card title is required");
    }

    if (!this.url || this.url.trim().length === 0) {
      throw new Error("Card URL is required");
    }

    if (!this.isValidUrl(this.url)) {
      throw new Error("Invalid URL format");
    }

    return true;
  }

  // Check if URL is valid
  isValidUrl(url) {
    try {
      // Add protocol if missing
      let urlToCheck = url;
      if (!url.match(/^https?:\/\//)) {
        urlToCheck = `https://${url}`;
      }

      new URL(urlToCheck);
      return true;
    } catch {
      return false;
    }
  }

  // Normalize URL (add protocol if missing)
  normalizeUrl() {
    if (!this.url.match(/^https?:\/\//)) {
      this.url = `https://${this.url}`;
    }
    return this.url;
  }

  // Update card data
  update(data) {
    const allowedFields = ["title", "url", "favicon", "order", "isActive"];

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
      url: this.url,
      favicon: this.favicon,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      order: this.order,
      isActive: this.isActive,
    };
  }

  // Create from plain object
  static fromJSON(data) {
    return new Card(data);
  }

  // Create default card
  static createDefault() {
    return new Card({
      title: "New Card",
      url: "https://example.com",
    });
  }
}
