// Main entry point for the Speed Dial Chrome Extension
// This file initializes all components and sets up the application

// Import all web components
import "./components/speed-dial.js";
import "./components/group.js";
import "./components/card.js";
import "./components/modal.js";
import "./components/favicon.js";

// Import utility modules
import "./utils/storage.js";

// Initialize the application when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  console.log("Speed Dial Extension initialized");

  // Check if the speed dial component is present
  const speedDial = document.querySelector("speed-dial-component");
  if (!speedDial) {
    console.error("Speed dial component not found");
    return;
  }

  // Initialize the speed dial component
  speedDial.initialize();
});

// Handle any unhandled errors
window.addEventListener("error", (event) => {
  console.error("Speed Dial Extension error:", event.error);
});

// Handle unhandled promise rejections
window.addEventListener("unhandledrejection", (event) => {
  console.error(
    "Speed Dial Extension unhandled promise rejection:",
    event.reason
  );
});
