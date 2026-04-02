# Temporal Gradients - Deployment Guide

## Quick Deploy to Netlify Drop

### Option 1: Drag & Drop (Easiest)
1. Select these files in your folder:
   - `index.html`
   - `styles.css`
   - `shaders.js`
   - `gradient-engine.js`
   - `app.js`

2. Drag them all into [Netlify Drop](https://app.netlify.com/drop)

3. Done! Your site will be live instantly.

### Option 2: Netlify CLI
```bash
# Install Netlify CLI (one time)
npm install -g netlify-cli

# Deploy from this directory
netlify deploy --prod
```

## Files Included

- **index.html** - Main application structure
- **styles.css** - Minimal terminal aesthetic styling
- **shaders.js** - WebGL vertex and fragment shaders
- **gradient-engine.js** - WebGL rendering engine
- **app.js** - UI controls and state management

## Features

- ✨ Real-time gradient generation with WebGL
- 🎨 Color palette presets
- 💾 Save/load custom presets (localStorage)
- 🔗 Share exact settings via URL
- ⏮️ Undo/Redo history
- 📤 Export/Import settings as JSON
- 🎬 Export PNG images and video recordings
- ⌨️ Keyboard shortcuts
- 🌱 Random seed generation for variations

## Keyboard Shortcuts

- `Space` - Pause/Play animation
- `Cmd/Ctrl + I` - Export image
- `Cmd/Ctrl + V` - Start/stop video recording
- `Cmd/Ctrl + Z` - Undo
- `Cmd/Ctrl + Shift + Z` - Redo

## Browser Compatibility

Requires a modern browser with WebGL support:
- Chrome/Edge (recommended)
- Firefox
- Safari

## Data Storage

User presets and history are stored locally in the browser using localStorage. Each user maintains their own saved presets on their device.
