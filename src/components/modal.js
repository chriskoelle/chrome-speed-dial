// Modal Component
// This component provides modal dialogs for add/edit operations

const css = `
  :host {
    display: none;
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 1000;
    outline: none;
  }

  .modal-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    box-sizing: border-box;
  }

  .modal-content {
    background: white;
    border-radius: 0.5rem;
    padding: 1.5rem;
    max-width: 28rem;
    width: 100%;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    position: relative;
    outline: none;
  }

  .modal-header {
    margin-bottom: 1.5rem;
  }

  .modal-title {
    font-size: 1.25rem;
    font-weight: 600;
    margin: 0;
    color: #202124;
  }

  .modal-body {
    margin-bottom: 1.5rem;
  }

  .form-group {
    margin-bottom: 1rem;
  }

  .form-label {
    display: block;
    font-size: 0.875rem;
    font-weight: 500;
    color: #202124;
    margin-bottom: 0.5rem;
  }

  .form-input {
    width: 100%;
    padding: 0.75rem;
    border: 1px solid #dadce0;
    border-radius: 0.25rem;
    font-size: 0.875rem;
    box-sizing: border-box;
    transition: border-color 0.2s ease;
  }

  .form-input:focus {
    outline: none;
    border-color: #4285f4;
  }

  .form-input.error {
    border-color: #ea4335;
  }

  .error-message {
    font-size: 0.75rem;
    color: #ea4335;
    margin-top: 0.25rem;
  }

  .modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
  }

  .btn {
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 0.25rem;
    font-size: 0.875rem;
    font-weight: 500;
    cursor: pointer;
    transition: all 0.2s ease;
  }

  .btn-secondary {
    background: transparent;
    color: #5f6368;
    border: 1px solid #dadce0;
  }

  .btn-secondary:hover {
    background: #f8f9fa;
    border-color: #5f6368;
  }

  .btn-primary {
    background: #4285f4;
    color: white;
  }

  .btn-primary:hover {
    background: #3367d6;
  }

  .btn-primary:disabled {
    background: #dadce0;
    color: #5f6368;
    cursor: not-allowed;
  }

  .btn:focus {
    outline: 2px solid #4285f4;
    outline-offset: 2px;
  }

  .delete-message {
    color: #202124;
    font-weight: 500;
    margin-bottom: 1rem;
    font-size: 1rem;
  }

  .card-action-prompt {
    color: #5f6368;
    margin-bottom: 1rem;
    font-size: 0.875rem;
  }

  .radio-group {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-top: 0.5rem;
  }

  .radio-option {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    cursor: pointer;
    padding: 0.75rem;
    border-radius: 0.5rem;
    transition: all 0.2s ease;
    border: 1px solid #e8eaed;
  }

  .radio-option:hover {
    background-color: #f8f9fa;
    border-color: #dadce0;
  }

  .radio-option input[type="radio"] {
    margin: 0;
    width: 1rem;
    height: 1rem;
  }

  .radio-option span {
    font-size: 0.875rem;
    color: #202124;
  }

  .move-options {
    padding: 0.75rem;
    border-radius: 0.5rem;
    border: 1px solid #e8eaed;
  }

  .error-message {
    color: #5f6368;
    font-size: 0.875rem;
    line-height: 1.4;
  }

  .warning-text {
    color: #ea4335;
    font-size: 0.75rem;
    font-style: italic;
    margin-top: 0.5rem;
  }

  .close-btn {
    position: absolute;
    top: 1rem;
    right: 1rem;
    background: transparent;
    border: none;
    padding: 0.5rem;
    border-radius: 0.25rem;
    cursor: pointer;
    color: #5f6368;
    transition: all 0.2s ease;
  }

  .close-btn:hover {
    background: #f1f3f4;
    color: #202124;
  }

  .close-btn:focus {
    outline: 2px solid #4285f4;
    outline-offset: 2px;
  }

  @media (max-width: 480px) {
    .modal-content {
      padding: 1rem;
    }

    .modal-footer {
      flex-direction: column;
    }

    .btn {
      width: 100%;
    }
  }
`;

class Modal extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.type = "add-card"; // 'add-card', 'edit-card', 'add-group', 'edit-group'
    this.data = {};
    this.onSave = null;
    this.onCancel = null;
  }

  connectedCallback() {
    this.render();
    this.attachEventListeners();
  }

  static get observedAttributes() {
    return ["type", "data"];
  }

  attributeChangedCallback(name, oldValue, newValue) {
    if (oldValue !== newValue) {
      if (name === "data") {
        this.data = JSON.parse(newValue || "{}");
      } else if (name === "type") {
        this.type = newValue;
      }
      this.render();
      this.attachEventListeners();
    }
  }

  attachEventListeners() {
    // Remove existing event listeners to prevent duplicates
    this.removeEventListeners();

    const overlay = this.shadowRoot.querySelector(".modal-overlay");
    const closeBtn = this.shadowRoot.querySelector(".close-btn");
    const cancelBtn = this.shadowRoot.querySelector(".btn-secondary");
    const saveBtn = this.shadowRoot.querySelector(".btn-primary");
    const form = this.shadowRoot.querySelector("form");

    if (overlay) {
      this._overlayListener = (e) => {
        if (e.target === overlay) {
          this.hide();
        }
      };
      overlay.addEventListener("click", this._overlayListener);
    }

    if (closeBtn) {
      this._closeBtnListener = () => this.handleCancel();
      closeBtn.addEventListener("click", this._closeBtnListener);
    }

    if (cancelBtn) {
      this._cancelBtnListener = () => this.handleCancel();
      cancelBtn.addEventListener("click", this._cancelBtnListener);
    }

    if (saveBtn) {
      // Don't add click listener to save button since it's inside the form
      // The form submit event will handle the save action
      console.log(
        "Save button found, but not adding click listener (form submit will handle it)"
      );
    }

    if (form) {
      this._formSubmitListener = (e) => {
        e.preventDefault();
        this.handleSave();
      };
      form.addEventListener("submit", this._formSubmitListener);
    }

    // Add real-time validation for input fields
    const inputs = this.shadowRoot.querySelectorAll(".form-input");
    inputs.forEach((input) => {
      input.addEventListener("input", () => this.validateField(input));
      input.addEventListener("blur", () => this.validateField(input));
    });

    // Handle radio button changes for delete group modal
    const radioButtons = this.shadowRoot.querySelectorAll(
      'input[name="cardAction"]'
    );
    radioButtons.forEach((radio) => {
      radio.addEventListener("change", () => this.handleCardActionChange());
    });

    // Handle Escape key
    this._escapeKeyListener = (e) => {
      if (e.key === "Escape" && this.isVisible()) {
        this.handleCancel();
      }
    };
    document.addEventListener("keydown", this._escapeKeyListener);
  }

  removeEventListeners() {
    console.log("=== Removing event listeners ===");

    const overlay = this.shadowRoot.querySelector(".modal-overlay");
    const closeBtn = this.shadowRoot.querySelector(".close-btn");
    const cancelBtn = this.shadowRoot.querySelector(".btn-secondary");
    const saveBtn = this.shadowRoot.querySelector(".btn-primary");
    const form = this.shadowRoot.querySelector("form");

    console.log("Found elements:", {
      overlay: !!overlay,
      closeBtn: !!closeBtn,
      cancelBtn: !!cancelBtn,
      saveBtn: !!saveBtn,
      form: !!form,
    });

    if (overlay && this._overlayListener) {
      overlay.removeEventListener("click", this._overlayListener);
      console.log("Removed overlay listener");
    }

    if (closeBtn && this._closeBtnListener) {
      closeBtn.removeEventListener("click", this._closeBtnListener);
      console.log("Removed close button listener");
    }

    if (cancelBtn && this._cancelBtnListener) {
      cancelBtn.removeEventListener("click", this._cancelBtnListener);
      console.log("Removed cancel button listener");
    }

    if (form && this._formSubmitListener) {
      form.removeEventListener("submit", this._formSubmitListener);
      console.log("Removed form submit listener");
    }

    if (this._escapeKeyListener) {
      document.removeEventListener("keydown", this._escapeKeyListener);
      console.log("Removed escape key listener");
    }
  }

  handleSave() {
    const formData = this.getFormData();
    if (this.validateForm(formData)) {
      if (this.onSave) {
        this.onSave(formData);
      } else {
        // Fallback to event dispatch for backward compatibility
        this.dispatchEvent(
          new CustomEvent("modalSave", {
            detail: { type: this.type, data: formData },
            bubbles: true,
            composed: true,
          })
        );
      }
      this.hide();
    }
  }

  handleCancel() {
    if (this.onCancel) {
      this.onCancel();
    } else {
      // Fallback to event dispatch for backward compatibility
      this.dispatchEvent(
        new CustomEvent("modalCancel", {
          detail: { type: this.type },
          bubbles: true,
          composed: true,
        })
      );
    }
    this.hide();
  }

  getFormData() {
    const inputs = this.shadowRoot.querySelectorAll(".form-input");
    const radioButtons = this.shadowRoot.querySelectorAll(
      'input[type="radio"]:checked'
    );
    const data = {};

    inputs.forEach((input) => {
      data[input.name] = input.value.trim();
    });

    radioButtons.forEach((radio) => {
      data[radio.name] = radio.value;
    });

    return data;
  }

  validateForm(data) {
    this.clearErrors();
    let isValid = true;

    if (this.type === "add-card" || this.type === "edit-card") {
      // Validate title
      if (!data.title || data.title.trim().length === 0) {
        this.showError("title", "Title is required");
        isValid = false;
      } else if (data.title.trim().length > 100) {
        this.showError("title", "Title must be 100 characters or less");
        isValid = false;
      }

      // Validate URL
      if (!data.url || data.url.trim().length === 0) {
        this.showError("url", "URL is required");
        isValid = false;
      } else {
        const urlValidation = this.validateUrl(data.url.trim());
        if (!urlValidation.isValid) {
          this.showError("url", urlValidation.error);
          isValid = false;
        }
      }
    } else if (this.type === "add-group" || this.type === "edit-group") {
      if (!data.title || data.title.trim().length === 0) {
        this.showError("title", "Group title is required");
        isValid = false;
      } else if (data.title.trim().length > 50) {
        this.showError("title", "Group title must be 50 characters or less");
        isValid = false;
      }
    }

    return isValid;
  }

  validateUrl(url) {
    // Check if URL is empty
    if (!url || url.trim().length === 0) {
      return { isValid: false, error: "URL is required" };
    }

    // Check URL length
    if (url.length > 2048) {
      return {
        isValid: false,
        error: "URL is too long (maximum 2048 characters)",
      };
    }

    // Add protocol if missing
    let urlToCheck = url;
    if (!url.match(/^https?:\/\//)) {
      urlToCheck = `https://${url}`;
    }

    try {
      const urlObj = new URL(urlToCheck);

      // Check for valid protocol
      if (!["http:", "https:"].includes(urlObj.protocol)) {
        return { isValid: false, error: "URL must use HTTP or HTTPS protocol" };
      }

      // Check for valid hostname
      if (!urlObj.hostname || urlObj.hostname.length === 0) {
        return { isValid: false, error: "URL must have a valid domain name" };
      }

      // Check for common invalid hostnames
      const invalidHostnames = ["localhost", "127.0.0.1", "0.0.0.0"];
      if (invalidHostnames.includes(urlObj.hostname.toLowerCase())) {
        return { isValid: false, error: "Please enter a valid public URL" };
      }

      return { isValid: true, error: null };
    } catch (error) {
      return { isValid: false, error: "Please enter a valid URL format" };
    }
  }

  isValidUrl(string) {
    return this.validateUrl(string).isValid;
  }

  showError(fieldName, message) {
    const input = this.shadowRoot.querySelector(`[name="${fieldName}"]`);
    const errorDiv = this.shadowRoot.querySelector(
      `[data-error="${fieldName}"]`
    );

    if (input) {
      input.classList.add("error");
    }

    if (errorDiv) {
      errorDiv.textContent = message;
      errorDiv.style.display = "block";
    }
  }

  showFormError(message) {
    // Show error for the entire form
    const formError = this.shadowRoot.querySelector('[data-error="form"]');
    if (formError) {
      formError.textContent = message;
      formError.style.display = "block";
    } else {
      // Create a form-level error if it doesn't exist
      const form = this.shadowRoot.querySelector("form");
      if (form) {
        const errorDiv = document.createElement("div");
        errorDiv.className = "error-message";
        errorDiv.setAttribute("data-error", "form");
        errorDiv.textContent = message;
        errorDiv.style.display = "block";
        form.insertBefore(errorDiv, form.firstChild);
      }
    }
  }

  validateField(input) {
    const fieldName = input.name;
    const value = input.value.trim();
    let isValid = true;
    let errorMessage = "";

    // Clear previous error for this field
    this.clearFieldError(fieldName);

    if (this.type === "add-card" || this.type === "edit-card") {
      if (fieldName === "title") {
        if (!value) {
          isValid = false;
          errorMessage = "Title is required";
        } else if (value.length > 100) {
          isValid = false;
          errorMessage = "Title must be 100 characters or less";
        }
      } else if (fieldName === "url") {
        if (!value) {
          isValid = false;
          errorMessage = "URL is required";
        } else {
          const urlValidation = this.validateUrl(value);
          if (!urlValidation.isValid) {
            isValid = false;
            errorMessage = urlValidation.error;
          }
        }
      }
    } else if (this.type === "add-group" || this.type === "edit-group") {
      if (fieldName === "title") {
        if (!value) {
          isValid = false;
          errorMessage = "Group title is required";
        } else if (value.length > 50) {
          isValid = false;
          errorMessage = "Group title must be 50 characters or less";
        }
      }
    }

    if (!isValid) {
      this.showFieldError(fieldName, errorMessage);
    }

    return isValid;
  }

  showFieldError(fieldName, message) {
    const input = this.shadowRoot.querySelector(`[name="${fieldName}"]`);
    const errorDiv = this.shadowRoot.querySelector(
      `[data-error="${fieldName}"]`
    );

    if (input) {
      input.classList.add("error");
    }

    if (errorDiv) {
      errorDiv.textContent = message;
      errorDiv.style.display = "block";
    }
  }

  clearFieldError(fieldName) {
    const input = this.shadowRoot.querySelector(`[name="${fieldName}"]`);
    const errorDiv = this.shadowRoot.querySelector(
      `[data-error="${fieldName}"]`
    );

    if (input) {
      input.classList.remove("error");
    }

    if (errorDiv) {
      errorDiv.style.display = "none";
    }
  }

  clearErrors() {
    const inputs = this.shadowRoot.querySelectorAll(".form-input");
    const errors = this.shadowRoot.querySelectorAll(".error-message");

    inputs.forEach((input) => input.classList.remove("error"));
    errors.forEach((error) => (error.style.display = "none"));
  }

  handleCardActionChange() {
    const moveRadio = this.shadowRoot.querySelector(
      'input[name="cardAction"][value="move"]'
    );
    const moveOptions = this.shadowRoot.querySelector(".move-options");

    if (moveRadio && moveOptions) {
      moveOptions.style.display = moveRadio.checked ? "block" : "none";
    }
  }

  render() {
    const { title, content, formFields } = this.getModalConfig();

    this.shadowRoot.innerHTML = `
      <style>${css}</style>

      <div class="modal-overlay">
        <div class="modal-content">
          <button class="close-btn" title="Close">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
          </button>

          <div class="modal-header">
            <h2 class="modal-title">${title}</h2>
          </div>

          <div class="modal-body">
            <form id="modal-form">
              ${formFields}
            </form>
          </div>

          <div class="modal-footer">
            ${
              this.type !== "error"
                ? '<button type="button" class="btn btn-secondary">Cancel</button>'
                : ""
            }
            <button type="submit" class="btn btn-primary" form="modal-form">${
              this.type === "delete-group" || this.type === "delete-card"
                ? "Confirm"
                : this.type === "error"
                ? "OK"
                : "Save"
            }</button>
          </div>
        </div>
      </div>
    `;
  }

  getModalConfig() {
    const configs = {
      "add-card": {
        title: "Add New Card",
        formFields: `
          <div class="form-group">
            <label class="form-label" for="title">Title</label>
            <input type="text" id="title" name="title" class="form-input" placeholder="Enter card title" value="${
              this.data.title || ""
            }">
            <div class="error-message" data-error="title" style="display: none;"></div>
          </div>
          <div class="form-group">
            <label class="form-label" for="url">URL</label>
            <input type="url" id="url" name="url" class="form-input" placeholder="https://example.com" value="${
              this.data.url || ""
            }">
            <div class="error-message" data-error="url" style="display: none;"></div>
          </div>
        `,
      },
      "edit-card": {
        title: "Edit Card",
        formFields: `
          <div class="form-group">
            <label class="form-label" for="title">Title</label>
            <input type="text" id="title" name="title" class="form-input" placeholder="Enter card title" value="${
              this.data.title || ""
            }">
            <div class="error-message" data-error="title" style="display: none;"></div>
          </div>
          <div class="form-group">
            <label class="form-label" for="url">URL</label>
            <input type="url" id="url" name="url" class="form-input" placeholder="https://example.com" value="${
              this.data.url || ""
            }">
            <div class="error-message" data-error="url" style="display: none;"></div>
          </div>
        `,
      },
      "add-group": {
        title: "Add New Group",
        formFields: `
          <div class="form-group">
            <label class="form-label" for="title">Group Title</label>
            <input type="text" id="title" name="title" class="form-input" placeholder="Enter group title" value="${
              this.data.title || ""
            }">
            <div class="error-message" data-error="title" style="display: none;"></div>
          </div>
        `,
      },
      "edit-group": {
        title: "Edit Group",
        formFields: `
          <div class="form-group">
            <label class="form-label" for="title">Group Title</label>
            <input type="text" id="title" name="title" class="form-input" placeholder="Enter group title" value="${
              this.data.title || ""
            }">
            <div class="error-message" data-error="title" style="display: none;"></div>
          </div>
        `,
      },
      "delete-group": {
        title: "Delete Group",
        formFields: `
          <div class="form-group">
            ${
              this.data.cardCount > 0
                ? `
              <p class="card-action-prompt">What would you like to do with the group's ${
                this.data.cardCount
              } card${this.data.cardCount === 1 ? "" : "s"}?</p>
              <div class="form-group">
                <div class="radio-group">
                  <label class="radio-option">
                    <input type="radio" name="cardAction" value="delete" checked>
                    <span>Delete all cards with the group</span>
                  </label>
                  ${
                    this.data.availableGroups &&
                    this.data.availableGroups.length > 0
                      ? `
                    <label class="radio-option">
                      <input type="radio" name="cardAction" value="move">
                      <span>Move cards to another group</span>
                    </label>
                    <div class="form-group move-options" style="display: none;">
                      <label class="form-label" for="targetGroup">Select target group:</label>
                      <select id="targetGroup" name="targetGroup" class="form-input">
                        ${this.data.availableGroups
                          .map(
                            (group, index) =>
                              `<option value="${group.id}">${group.title}</option>`
                          )
                          .join("")}
                      </select>
                    </div>
                  `
                      : ""
                  }
                </div>
              </div>
            `
                : ""
            }
          </div>
        `,
      },
      "error": {
        title: "Cannot Delete Group",
        formFields: `
          <div class="form-group">
            <p class="error-message">${this.data.message}</p>
          </div>
        `,
      },
      "delete-card": {
        title: "Delete Card",
        formFields: `
          <div class="form-group">
            <p class="delete-message">Are you sure you want to delete "${this.data.cardTitle}"?</p>
          </div>
        `,
      },
    };

    return configs[this.type] || configs["add-card"];
  }

  show(type = "add-card", data = {}, callbacks = {}) {
    this.type = type;
    this.data = data;
    this.onSave = callbacks.onSave || null;
    this.onCancel = callbacks.onCancel || null;
    this.style.display = "block";
    this.render();
    this.attachEventListeners();

    // Focus first input
    setTimeout(() => {
      const firstInput = this.shadowRoot.querySelector(".form-input");
      if (firstInput) {
        firstInput.focus();
      }
    }, 100);
  }

  hide() {
    this.style.display = "none";
    this.clearErrors();
  }

  isVisible() {
    return this.style.display === "block";
  }
}

customElements.define("modal-component", Modal);
