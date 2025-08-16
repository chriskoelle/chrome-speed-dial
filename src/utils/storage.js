// Storage Utility
// Handles Chrome extension storage operations for data persistence

class StorageManager {
  constructor() {
    this.isAvailable = typeof chrome !== "undefined" && chrome.storage;
    this.cache = new Map();
    this.listeners = new Map();
  }

  // Save data to Chrome storage
  async save(key, data) {
    if (!this.isAvailable) {
      console.warn("Chrome storage not available, using localStorage fallback");
      localStorage.setItem(key, JSON.stringify(data));
      this.cache.set(key, data);
      this.notifyListeners(key, data);
      return;
    }

    try {
      await chrome.storage.local.set({ [key]: data });
      this.cache.set(key, data);
      this.notifyListeners(key, data);
      console.log(`Data saved to storage: ${key}`);
    } catch (error) {
      console.error("Error saving to storage:", error);
      throw error;
    }
  }

  // Load data from Chrome storage
  async load(key) {
    // Check cache first
    if (this.cache.has(key)) {
      return this.cache.get(key);
    }

    if (!this.isAvailable) {
      console.warn("Chrome storage not available, using localStorage fallback");
      const data = localStorage.getItem(key);
      const parsedData = data ? JSON.parse(data) : null;
      this.cache.set(key, parsedData);
      return parsedData;
    }

    try {
      const result = await chrome.storage.local.get([key]);
      const data = result[key] || null;
      this.cache.set(key, data);
      return data;
    } catch (error) {
      console.error("Error loading from storage:", error);
      throw error;
    }
  }

  // Remove data from Chrome storage
  async remove(key) {
    if (!this.isAvailable) {
      console.warn("Chrome storage not available, using localStorage fallback");
      localStorage.removeItem(key);
      this.cache.delete(key);
      this.notifyListeners(key, null);
      return;
    }

    try {
      await chrome.storage.local.remove([key]);
      this.cache.delete(key);
      this.notifyListeners(key, null);
      console.log(`Data removed from storage: ${key}`);
    } catch (error) {
      console.error("Error removing from storage:", error);
      throw error;
    }
  }

  // Clear all storage
  async clear() {
    if (!this.isAvailable) {
      console.warn("Chrome storage not available, using localStorage fallback");
      localStorage.clear();
      this.cache.clear();
      this.notifyListeners("*", null);
      return;
    }

    try {
      await chrome.storage.local.clear();
      this.cache.clear();
      this.notifyListeners("*", null);
      console.log("Storage cleared");
    } catch (error) {
      console.error("Error clearing storage:", error);
      throw error;
    }
  }

  // Get multiple keys at once
  async getMultiple(keys) {
    if (!this.isAvailable) {
      console.warn("Chrome storage not available, using localStorage fallback");
      const result = {};
      for (const key of keys) {
        const data = localStorage.getItem(key);
        result[key] = data ? JSON.parse(data) : null;
      }
      return result;
    }

    try {
      return await chrome.storage.local.get(keys);
    } catch (error) {
      console.error("Error loading multiple keys from storage:", error);
      throw error;
    }
  }

  // Save multiple keys at once
  async setMultiple(data) {
    if (!this.isAvailable) {
      console.warn("Chrome storage not available, using localStorage fallback");
      for (const [key, value] of Object.entries(data)) {
        localStorage.setItem(key, JSON.stringify(value));
        this.cache.set(key, value);
      }
      this.notifyListeners("*", data);
      return;
    }

    try {
      await chrome.storage.local.set(data);
      for (const [key, value] of Object.entries(data)) {
        this.cache.set(key, value);
      }
      this.notifyListeners("*", data);
      console.log(
        `Multiple keys saved to storage: ${Object.keys(data).join(", ")}`
      );
    } catch (error) {
      console.error("Error saving multiple keys to storage:", error);
      throw error;
    }
  }

  // Subscribe to storage changes
  subscribe(key, callback) {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, new Set());
    }
    this.listeners.get(key).add(callback);

    // Return unsubscribe function
    return () => {
      const callbacks = this.listeners.get(key);
      if (callbacks) {
        callbacks.delete(callback);
        if (callbacks.size === 0) {
          this.listeners.delete(key);
        }
      }
    };
  }

  // Notify listeners of changes
  notifyListeners(key, data) {
    // Notify specific key listeners
    if (this.listeners.has(key)) {
      this.listeners.get(key).forEach((callback) => {
        try {
          callback(data);
        } catch (error) {
          console.error("Error in storage listener:", error);
        }
      });
    }

    // Notify wildcard listeners
    if (this.listeners.has("*")) {
      this.listeners.get("*").forEach((callback) => {
        try {
          callback({ [key]: data });
        } catch (error) {
          console.error("Error in storage wildcard listener:", error);
        }
      });
    }
  }

  // Get storage usage information
  async getUsage() {
    if (!this.isAvailable) {
      return { bytesInUse: 0, quotaBytes: 0 };
    }

    try {
      return await chrome.storage.local.getBytesInUse();
    } catch (error) {
      console.error("Error getting storage usage:", error);
      return { bytesInUse: 0, quotaBytes: 0 };
    }
  }

  // Validate data structure
  validateData(data, schema) {
    if (!data) return false;

    for (const [key, type] of Object.entries(schema)) {
      if (!(key in data)) return false;
      if (typeof data[key] !== type) return false;
    }

    return true;
  }

  // Export data for backup
  async exportData() {
    const allData = {};

    if (this.isAvailable) {
      try {
        const result = await chrome.storage.local.get(null);
        Object.assign(allData, result);
      } catch (error) {
        console.error("Error exporting data:", error);
      }
    } else {
      // Export from localStorage
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith("speed-dial-")) {
          try {
            allData[key] = JSON.parse(localStorage.getItem(key));
          } catch (error) {
            console.warn(`Error parsing localStorage key ${key}:`, error);
          }
        }
      }
    }

    return {
      version: "1.0",
      timestamp: new Date().toISOString(),
      data: allData,
    };
  }

  // Import data from backup
  async importData(backupData) {
    if (!backupData || !backupData.data) {
      throw new Error("Invalid backup data format");
    }

    try {
      await this.setMultiple(backupData.data);
      console.log("Data imported successfully");
      return true;
    } catch (error) {
      console.error("Error importing data:", error);
      throw error;
    }
  }
}

// Export singleton instance
export const storageManager = new StorageManager();

// Storage keys
export const STORAGE_KEYS = {
  GROUPS: "speed-dial-groups",
  SETTINGS: "speed-dial-settings",
  VERSION: "speed-dial-version",
};

// Data schemas for validation
export const DATA_SCHEMAS = {
  GROUPS: {
    id: "string",
    title: "string",
    cards: "object",
  },
  SETTINGS: {
    theme: "string",
    layout: "string",
    autoBackup: "boolean",
  },
};
