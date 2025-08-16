# Chrome Speed Dial Extension

A customizable new tab page extension for Chrome that replaces the default new tab with a personalized grid of link cards organized in groups. Similar to Chrome's built-in shortcuts feature but with enhanced customization and organization capabilities.

## Features

### 🎯 Core Functionality
- **Customizable Link Cards**: Create cards with custom titles and URLs for quick access to your favorite websites
- **Group Organization**: Organize cards into multiple groups with custom titles
- **Favicon Display**: Automatic favicon loading for each website
- **Responsive Design**: Adapts to different screen sizes with a responsive grid layout

### 🎨 User Interface
- **Clean, Modern Design**: Minimalist interface that doesn't distract from your workflow
- **Hover Effects**: Visual feedback on interactive elements
- **Drag & Drop**: Reorder cards within groups and move cards between groups
- **Modal Dialogs**: Clean, accessible dialogs for adding and editing content

### 🔧 Management Features
- **Add/Edit/Delete Cards**: Full CRUD operations for link cards
- **Group Management**: Create, rename, and delete groups with card handling options
- **Data Persistence**: All data stored locally in Chrome's storage
- **No External Dependencies**: Pure vanilla JavaScript and Web Components

## Installation

### Development Installation
1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension directory
5. The extension will now replace your new tab page

### Chrome Web Store (Coming Soon)
The extension will be available on the Chrome Web Store for easy installation.

## Usage

### Getting Started
1. **First Launch**: The extension starts with a sample group containing test links
2. **Add Your First Group**: Click the "+ Add Group" button to create your first group
3. **Add Cards**: Click "+ Add Card" within any group to add your favorite websites

### Managing Cards
- **Add Card**: Click "+ Add Card" in any group
- **Edit Card**: Click the edit (pencil) icon on any card
- **Delete Card**: Click the delete (trash) icon on any card
- **Move Card**: Drag and drop cards between groups or reorder within groups

### Managing Groups
- **Add Group**: Click "+ Add Group" at the bottom of the page
- **Rename Group**: Click the edit icon next to the group title
- **Delete Group**: Click the delete icon next to the group title
  - Choose to delete all cards or move them to another group
- **Reorder Groups**: Drag and drop groups to change their order

### Data Management
- **Automatic Saving**: All changes are automatically saved to Chrome's local storage
- **No Cloud Sync**: Data is stored locally on your device for privacy
- **Persistent**: Your speed dial configuration persists across browser sessions

## Technical Details

### Architecture
- **Web Components**: Built using vanilla JavaScript Web Components for modularity
- **Shadow DOM**: Component encapsulation for clean styling and functionality
- **Chrome Extension APIs**: Uses Chrome's storage and favicon APIs
- **Responsive CSS**: CSS Grid and Flexbox for adaptive layouts

### File Structure
```
chrome-speed-dial/
├── manifest.json              # Extension manifest
├── index.html                 # New tab page
├── index.css                  # Main stylesheet
├── icons/                     # Extension icons
├── src/
│   ├── main.js               # Application entry point
│   ├── components/           # Web Components
│   │   ├── speed-dial.js     # Main container
│   │   ├── group.js          # Group component
│   │   ├── card.js           # Card component
│   │   ├── modal.js          # Modal dialog
│   │   └── favicon.js        # Favicon component
│   ├── models/               # Data models
│   │   ├── card.js           # Card data model
│   │   ├── group.js          # Group data model
│   │   └── speed-dial-data.js # Main data model
│   └── utils/
│       └── storage.js        # Storage utilities
└── tasks/                    # Project documentation
```

### Key Components

#### SpeedDial Component
- Main container that manages all groups and data
- Handles data loading, saving, and validation
- Coordinates between child components

#### Group Component
- Manages a collection of cards
- Handles group title editing and deletion
- Implements drag-and-drop for card reordering

#### Card Component
- Individual link card with favicon display
- Handles click navigation and editing
- Implements drag-and-drop functionality

#### Modal Component
- Reusable modal dialog for all forms
- Supports different modal types (add/edit/delete)
- Handles form validation and submission

#### Favicon Component
- Dedicated component for favicon display
- Uses Chrome's built-in favicon API
- Handles loading states and fallbacks

### Data Models
- **Card**: Represents a single link with title, URL, and metadata
- **Group**: Contains a title and array of cards
- **SpeedDialData**: Main data structure containing all groups

### Storage
- Uses Chrome's `chrome.storage.local` API
- Automatic data validation and recovery
- Batch operations for performance
- Event system for data changes

## Browser Compatibility

- **Chrome**: 88+ (Manifest V3 support required)
- **Edge**: 88+ (Chromium-based)
- **Other Chromium browsers**: Should work with Manifest V3 support

## Privacy

- **Local Storage Only**: All data is stored locally on your device
- **No External Requests**: Except for favicon loading (which uses Chrome's built-in API)
- **No Analytics**: No tracking or data collection
- **Open Source**: Transparent code for security review

## Development

### Prerequisites
- Chrome browser with developer mode enabled
- Basic knowledge of JavaScript and Chrome Extensions

### Local Development
1. Make changes to the source code
2. Go to `chrome://extensions/`
3. Click the refresh icon on the extension
4. Open a new tab to see your changes

### Building for Production
1. Ensure all files are properly structured
2. Test thoroughly in development mode
3. Create a ZIP file of the extension directory
4. Submit to Chrome Web Store (when ready)

## Contributing

This is a personal project, but suggestions and improvements are welcome. The codebase is designed to be:
- **Modular**: Easy to extend with new features
- **Maintainable**: Clean, well-documented code
- **Accessible**: Follows web accessibility guidelines
- **Performant**: Optimized for fast loading and smooth interactions

## License

This project is open source and available under the MIT License.

## Support

For issues, questions, or feature requests, please create an issue in the project repository.

---

**Note**: This extension is designed to enhance your browsing experience by providing quick access to your most-used websites. It respects your privacy and keeps all data local to your device.
