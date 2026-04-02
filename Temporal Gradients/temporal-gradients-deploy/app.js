// Initialize the gradient engine
const canvas = document.getElementById('gradientCanvas');
const engine = new GradientEngine(canvas);

// Start animation
engine.start();

// History management
let history = [];
let historyIndex = -1;
const MAX_HISTORY = 50;

function saveToHistory() {
    // Remove any future history if we're not at the end
    if (historyIndex < history.length - 1) {
        history = history.slice(0, historyIndex + 1);
    }

    // Add current state
    history.push(engine.getState());

    // Limit history size
    if (history.length > MAX_HISTORY) {
        history.shift();
    } else {
        historyIndex++;
    }

    updateHistoryButtons();
    updateURL();
}

function updateHistoryButtons() {
    document.getElementById('undo').disabled = historyIndex <= 0;
    document.getElementById('redo').disabled = historyIndex >= history.length - 1;
}

// Preset management
function loadPresets() {
    const saved = localStorage.getItem('temporalGradients_presets');
    return saved ? JSON.parse(saved) : [];
}

function savePresets(presets) {
    localStorage.setItem('temporalGradients_presets', JSON.stringify(presets));
}

function renderPresetList() {
    const presets = loadPresets();
    const listEl = document.getElementById('presetList');

    if (presets.length === 0) {
        listEl.innerHTML = '<div style="color: var(--text-dim); font-size: 11px; padding: 8px;">No saved presets</div>';
        return;
    }

    listEl.innerHTML = presets.map((preset, index) => `
        <div class="preset-item">
            <span data-index="${index}">${preset.name}</span>
            <button data-index="${index}" class="delete-preset">×</button>
        </div>
    `).join('');

    // Add load preset listeners
    listEl.querySelectorAll('span').forEach(span => {
        span.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            loadPreset(index);
        });
    });

    // Add delete preset listeners
    listEl.querySelectorAll('.delete-preset').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = parseInt(e.target.dataset.index);
            deletePreset(index);
        });
    });
}

function loadPreset(index) {
    const presets = loadPresets();
    const preset = presets[index];
    if (!preset) return;

    engine.loadState(preset.state);
    updateUIFromEngine();
    saveToHistory();
}

function deletePreset(index) {
    const presets = loadPresets();
    presets.splice(index, 1);
    savePresets(presets);
    renderPresetList();
}

function updateUIFromEngine() {
    const state = engine.getState();

    // Update colors
    ['color1', 'color2', 'color3', 'color4'].forEach(colorId => {
        const rgb = state.params[colorId];
        const hex = '#' + rgb.map(v => {
            const component = Math.round(v * 255).toString(16);
            return component.length === 1 ? '0' + component : component;
        }).join('');
        document.getElementById(colorId).value = hex;
    });

    // Update sliders
    sliders.forEach(slider => {
        const value = state.params[slider.param];
        document.getElementById(slider.id).value = value;
        document.getElementById(slider.valId).textContent = value.toFixed(value < 2 ? 1 : 0);
    });

    // Update canvas size
    document.getElementById('canvasWidth').value = state.canvasWidth;
    document.getElementById('canvasHeight').value = state.canvasHeight;

    // Update seed display
    document.getElementById('seedVal').textContent = Math.floor(state.params.seed);
}

// URL state management
let urlUpdateTimeout;

function encodeStateToURL() {
    const state = engine.getState();
    const json = JSON.stringify(state);
    const base64 = btoa(json);
    window.history.replaceState(null, '', '#' + base64);
}

function decodeStateFromURL() {
    const hash = window.location.hash.slice(1);
    if (!hash) return false;

    try {
        const json = atob(hash);
        const state = JSON.parse(json);
        engine.loadState(state);
        updateUIFromEngine();
        return true;
    } catch (e) {
        console.error('Failed to decode URL state:', e);
        return false;
    }
}

function updateURL() {
    // Debounce URL updates to avoid spamming on slider drag
    clearTimeout(urlUpdateTimeout);
    urlUpdateTimeout = setTimeout(() => {
        encodeStateToURL();
    }, 500);
}

// Try to load state from URL on init
const loadedFromURL = decodeStateFromURL();

// Initialize history with current state
if (!loadedFromURL) {
    saveToHistory();
} else {
    // URL state loaded, save it as first history entry
    saveToHistory();
}

// Preset configurations - localized, flowing color clouds
const presets = {
    sunset: {
        color1: '#ffb5c5',
        color2: '#ffccaa',
        color3: '#ff9e80',
        color4: '#fff5f0',
        speed: 0.25,
        noiseIntensity: 0.7,
        noiseScale: 1.3,
        whispAmount: 0.75,
        complexity: 4
    },
    ocean: {
        color1: '#a8d8ea',
        color2: '#7ec8e3',
        color3: '#d5f4f4',
        color4: '#f0faff',
        speed: 0.3,
        noiseIntensity: 0.8,
        noiseScale: 1.5,
        whispAmount: 0.8,
        complexity: 4
    },
    aurora: {
        color1: '#d4b5f7',
        color2: '#b8e0f6',
        color3: '#c9f0d9',
        color4: '#fafcff',
        speed: 0.2,
        noiseIntensity: 0.6,
        noiseScale: 1.2,
        whispAmount: 0.85,
        complexity: 3
    },
    cosmic: {
        color1: '#c7a4d9',
        color2: '#e5a9c5',
        color3: '#f5c7a8',
        color4: '#fff5f5',
        speed: 0.35,
        noiseIntensity: 0.9,
        noiseScale: 1.7,
        whispAmount: 0.7,
        complexity: 5
    }
};

// Color palettes
const colorPalettes = {
    snowy: {
        color1: '#e8e8e8',
        color2: '#d0d0d0',
        color3: '#b8b8b8',
        color4: '#f5f5f5'
    },
    sunset: {
        color1: '#ff6b6b',
        color2: '#ff8e53',
        color3: '#ffd93d',
        color4: '#ff6ba8'
    },
    ocean: {
        color1: '#0a4d68',
        color2: '#088395',
        color3: '#05bfdb',
        color4: '#00d4ff'
    },
    forest: {
        color1: '#2d5016',
        color2: '#4a7c17',
        color3: '#88ab75',
        color4: '#c8d5b9'
    },
    cosmic: {
        color1: '#1e0342',
        color2: '#6b2d5c',
        color3: '#c74b50',
        color4: '#d4a5a5'
    },
    neon: {
        color1: '#ff006e',
        color2: '#8338ec',
        color3: '#3a86ff',
        color4: '#06ffa5'
    }
};

// Color palette preset buttons with active state
document.querySelectorAll('[data-palette]').forEach(button => {
    button.addEventListener('click', (e) => {
        const paletteName = e.target.dataset.palette;
        const palette = colorPalettes[paletteName];

        if (palette) {
            // Update active state
            document.querySelectorAll('#colorPresets .btn-preset').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');

            Object.keys(palette).forEach(colorKey => {
                const colorValue = palette[colorKey];
                engine.updateParam(colorKey, colorValue);
                document.getElementById(colorKey).value = colorValue;
            });
            saveToHistory();
        }
    });
});

// Connect color inputs
['color1', 'color2', 'color3', 'color4'].forEach(colorId => {
    const input = document.getElementById(colorId);
    input.addEventListener('input', (e) => {
        engine.updateParam(colorId, e.target.value);
    });
    input.addEventListener('change', () => saveToHistory());
});

// Position presets
const positionPresets = {
    'center': { positionX: 0, positionY: 0 },
    'top': { positionX: 0, positionY: 0.6 },
    'bottom': { positionX: 0, positionY: -0.6 },
    'left': { positionX: -0.6, positionY: 0 },
    'right': { positionX: 0.6, positionY: 0 },
    'top-left': { positionX: -0.6, positionY: 0.6 },
    'top-right': { positionX: 0.6, positionY: 0.6 },
    'bottom-left': { positionX: -0.6, positionY: -0.6 },
    'bottom-right': { positionX: 0.6, positionY: -0.6 }
};

// Track active masks
const activeMasks = {
    left: false,
    right: false,
    top: false,
    bottom: false
};

// Animated toggle
document.getElementById('animated').addEventListener('change', (e) => {
    const isAnimated = e.target.checked;
    engine.toggleAnimation(isAnimated);
});

// New seed button
document.getElementById('newSeed').addEventListener('click', () => {
    const newSeed = Math.random() * 10000;
    engine.updateParam('seed', newSeed);
    document.getElementById('seedVal').textContent = Math.floor(newSeed);
    saveToHistory();
});

// Update seed display on load
document.getElementById('seedVal').textContent = Math.floor(engine.params.seed);

// Canvas size presets with active state
document.querySelectorAll('[data-size]').forEach(button => {
    button.addEventListener('click', (e) => {
        const sizeStr = e.target.dataset.size;
        const [width, height] = sizeStr.split('x').map(Number);

        // Update active state
        document.querySelectorAll('#sizePresets .btn-preset').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');

        document.getElementById('canvasWidth').value = width;
        document.getElementById('canvasHeight').value = height;

        engine.setCanvasSize(width, height);
        saveToHistory();
    });
});

// Set initial canvas size to 1080x1080
engine.setCanvasSize(1080, 1080);

// Apply custom size
document.getElementById('applySize').addEventListener('click', () => {
    const width = parseInt(document.getElementById('canvasWidth').value);
    const height = parseInt(document.getElementById('canvasHeight').value);

    if (width >= 100 && width <= 7680 && height >= 100 && height <= 4320) {
        engine.setCanvasSize(width, height);
        saveToHistory();
    }
});

// Allow Enter key to apply size
document.getElementById('canvasWidth').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') document.getElementById('applySize').click();
});
document.getElementById('canvasHeight').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') document.getElementById('applySize').click();
});

// Connect slider inputs with value displays
const sliders = [
    { id: 'complexity', param: 'complexity', valId: 'complexityVal' },
    { id: 'noiseIntensity', param: 'noiseIntensity', valId: 'noiseIntensityVal' },
    { id: 'noiseScale', param: 'noiseScale', valId: 'noiseScaleVal' },
    { id: 'whispAmount', param: 'whispAmount', valId: 'whispAmountVal' },
    { id: 'noiseTexture', param: 'noiseTexture', valId: 'noiseTextureVal' },
    { id: 'edgeWhisps', param: 'edgeWhisps', valId: 'edgeWhispsVal' },
    { id: 'positionX', param: 'positionX', valId: 'posXVal' },
    { id: 'positionY', param: 'positionY', valId: 'posYVal' },
    { id: 'maskStrength', param: 'maskStrength', valId: 'maskStrengthVal' },
    { id: 'maskSoftness', param: 'maskSoftness', valId: 'maskSoftnessVal' },
    { id: 'maskTexture', param: 'maskTexture', valId: 'maskTextureVal' }
];

sliders.forEach(slider => {
    const input = document.getElementById(slider.id);
    const valueDisplay = document.getElementById(slider.valId);

    input.addEventListener('input', (e) => {
        const value = parseFloat(e.target.value);
        valueDisplay.textContent = value.toFixed(value < 2 ? 1 : 0);
        engine.updateParam(slider.param, value);
    });
    input.addEventListener('change', () => saveToHistory());
});

// Position preset buttons with active state
document.querySelectorAll('[data-position]').forEach(button => {
    button.addEventListener('click', (e) => {
        const positionName = e.target.dataset.position;
        const position = positionPresets[positionName];

        if (position) {
            // Update active state
            document.querySelectorAll('#positionPresets .btn-preset').forEach(btn => btn.classList.remove('active'));
            e.target.classList.add('active');

            // Update engine
            engine.updateParam('positionX', position.positionX);
            engine.updateParam('positionY', position.positionY);

            // Update UI sliders
            document.getElementById('positionX').value = position.positionX;
            document.getElementById('positionY').value = position.positionY;
            document.getElementById('posXVal').textContent = position.positionX.toFixed(1);
            document.getElementById('posYVal').textContent = position.positionY.toFixed(1);
            saveToHistory();
        }
    });
});

// Mask preset buttons - toggleable
document.querySelectorAll('[data-mask]').forEach(button => {
    button.addEventListener('click', (e) => {
        const maskName = e.target.dataset.mask;

        if (maskName === 'none') {
            // Clear all masks
            activeMasks.left = false;
            activeMasks.right = false;
            activeMasks.top = false;
            activeMasks.bottom = false;

            engine.updateParam('maskLeft', 0);
            engine.updateParam('maskRight', 0);
            engine.updateParam('maskTop', 0);
            engine.updateParam('maskBottom', 0);

            // Remove active class from all buttons
            document.querySelectorAll('[data-mask]').forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
        } else if (maskName === 'top-left') {
            activeMasks.top = !activeMasks.top;
            activeMasks.left = !activeMasks.left;
            engine.updateParam('maskTop', activeMasks.top ? 1 : 0);
            engine.updateParam('maskLeft', activeMasks.left ? 1 : 0);
            button.classList.toggle('active');
        } else if (maskName === 'top-right') {
            activeMasks.top = !activeMasks.top;
            activeMasks.right = !activeMasks.right;
            engine.updateParam('maskTop', activeMasks.top ? 1 : 0);
            engine.updateParam('maskRight', activeMasks.right ? 1 : 0);
            button.classList.toggle('active');
        } else if (maskName === 'bottom-left') {
            activeMasks.bottom = !activeMasks.bottom;
            activeMasks.left = !activeMasks.left;
            engine.updateParam('maskBottom', activeMasks.bottom ? 1 : 0);
            engine.updateParam('maskLeft', activeMasks.left ? 1 : 0);
            button.classList.toggle('active');
        } else if (maskName === 'bottom-right') {
            activeMasks.bottom = !activeMasks.bottom;
            activeMasks.right = !activeMasks.right;
            engine.updateParam('maskBottom', activeMasks.bottom ? 1 : 0);
            engine.updateParam('maskRight', activeMasks.right ? 1 : 0);
            button.classList.toggle('active');
        } else {
            // Toggle individual direction
            activeMasks[maskName] = !activeMasks[maskName];
            const paramName = 'mask' + maskName.charAt(0).toUpperCase() + maskName.slice(1);
            engine.updateParam(paramName, activeMasks[maskName] ? 1 : 0);
            button.classList.toggle('active');
        }
        saveToHistory();
    });
});

// Preset buttons
document.querySelectorAll('[data-preset]').forEach(button => {
    button.addEventListener('click', (e) => {
        const presetName = e.target.dataset.preset;
        const preset = presets[presetName];

        if (preset) {
            applyPreset(preset);
        }
    });
});

function applyPreset(preset) {
    // Update engine parameters
    Object.keys(preset).forEach(key => {
        engine.updateParam(key, preset[key]);
    });

    // Update UI controls and value displays
    Object.keys(preset).forEach(key => {
        const input = document.getElementById(key);
        if (input) {
            input.value = preset[key];

            // Update value display for sliders
            const slider = sliders.find(s => s.id === key);
            if (slider) {
                const valueDisplay = document.getElementById(slider.valId);
                if (valueDisplay) {
                    const value = parseFloat(preset[key]);
                    valueDisplay.textContent = value.toFixed(value < 2 ? 1 : 0);
                }
            }
        }
    });
}

// Export image
document.getElementById('exportImage').addEventListener('click', () => {
    const statusEl = document.querySelector('.export-status');
    statusEl.textContent = 'Capturing image...';

    setTimeout(() => {
        const dataUrl = engine.captureFrame();
        const link = document.createElement('a');
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
        link.download = `temporal-gradient-${timestamp}.png`;
        link.href = dataUrl;
        link.click();

        statusEl.textContent = 'Image exported!';
        setTimeout(() => statusEl.textContent = '', 3000);
    }, 100);
});

// Export video
let mediaRecorder;
let recordedChunks = [];

document.getElementById('exportVideo').addEventListener('click', () => {
    const statusEl = document.querySelector('.export-status');
    const button = document.getElementById('exportVideo');

    if (mediaRecorder && mediaRecorder.state === 'recording') {
        // Stop recording
        mediaRecorder.stop();
        button.textContent = 'Export Video (MP4)';
        return;
    }

    // Start recording
    try {
        recordedChunks = [];
        const stream = canvas.captureStream(60); // 60 FPS

        // Try different MIME types for better compatibility
        let mimeType = 'video/webm;codecs=vp9';
        if (!MediaRecorder.isTypeSupported(mimeType)) {
            mimeType = 'video/webm;codecs=vp8';
        }
        if (!MediaRecorder.isTypeSupported(mimeType)) {
            mimeType = 'video/webm';
        }

        mediaRecorder = new MediaRecorder(stream, {
            mimeType: mimeType,
            videoBitsPerSecond: 8000000 // 8 Mbps for high quality
        });

        mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
                recordedChunks.push(event.data);
            }
        };

        mediaRecorder.onstop = () => {
            const blob = new Blob(recordedChunks, { type: mimeType });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
            const extension = mimeType.includes('mp4') ? 'mp4' : 'webm';
            link.download = `temporal-gradient-${timestamp}.${extension}`;
            link.href = url;
            link.click();

            statusEl.textContent = 'Video exported!';
            setTimeout(() => statusEl.textContent = '', 3000);
            URL.revokeObjectURL(url);
        };

        mediaRecorder.start();
        button.textContent = 'Stop Recording';
        statusEl.textContent = 'Recording... (click again to stop)';

        // Auto-stop after 10 seconds
        setTimeout(() => {
            if (mediaRecorder && mediaRecorder.state === 'recording') {
                mediaRecorder.stop();
                button.textContent = 'Export Video (MP4)';
            }
        }, 10000);

    } catch (error) {
        console.error('Error starting video recording:', error);
        statusEl.textContent = 'Video recording not supported';
        setTimeout(() => statusEl.textContent = '', 3000);
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Space to pause/play
    if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
        e.preventDefault();
        if (engine.isAnimating) {
            engine.stop();
        } else {
            engine.start();
        }
    }

    // I for image export
    if (e.key === 'i' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        document.getElementById('exportImage').click();
    }

    // V for video export
    if (e.key === 'v' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        document.getElementById('exportVideo').click();
    }

    // Z for undo/redo
    if (e.key === 'z' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (e.shiftKey) {
            document.getElementById('redo').click();
        } else {
            document.getElementById('undo').click();
        }
    }
});

// Save preset
document.getElementById('savePreset').addEventListener('click', () => {
    const name = prompt('Enter preset name:');
    if (!name) return;

    const presets = loadPresets();
    presets.push({
        name: name,
        state: engine.getState(),
        timestamp: Date.now()
    });
    savePresets(presets);
    renderPresetList();
});

// Copy link with current settings
document.getElementById('copyLink').addEventListener('click', () => {
    // Force immediate URL update
    encodeStateToURL();

    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
        const btn = document.getElementById('copyLink');
        const originalText = btn.textContent;
        btn.textContent = 'Copied!';
        setTimeout(() => {
            btn.textContent = originalText;
        }, 2000);
    }).catch(() => {
        prompt('Copy this URL:', url);
    });
});

// Undo/Redo
document.getElementById('undo').addEventListener('click', () => {
    if (historyIndex > 0) {
        historyIndex--;
        engine.loadState(history[historyIndex]);
        updateUIFromEngine();
        updateHistoryButtons();
    }
});

document.getElementById('redo').addEventListener('click', () => {
    if (historyIndex < history.length - 1) {
        historyIndex++;
        engine.loadState(history[historyIndex]);
        updateUIFromEngine();
        updateHistoryButtons();
    }
});

// Export settings
document.getElementById('exportSettings').addEventListener('click', () => {
    const state = engine.getState();
    const json = JSON.stringify(state, null, 2);

    // Copy to clipboard
    navigator.clipboard.writeText(json).then(() => {
        alert('Settings copied to clipboard!');
    }).catch(() => {
        // Fallback: show in prompt
        prompt('Copy these settings:', json);
    });
});

// Import settings
document.getElementById('importSettings').addEventListener('click', () => {
    const json = prompt('Paste settings JSON:');
    if (!json) return;

    try {
        const state = JSON.parse(json);
        engine.loadState(state);
        updateUIFromEngine();
        saveToHistory();
    } catch (e) {
        alert('Invalid settings JSON');
    }
});

// Render preset list on load
renderPresetList();

console.log('Temporal Gradients initialized!');
console.log('Keyboard shortcuts:');
console.log('  Space: Pause/Play animation');
console.log('  Cmd/Ctrl + I: Export image');
console.log('  Cmd/Ctrl + V: Start/stop video recording');
console.log('  Cmd/Ctrl + Z: Undo');
console.log('  Cmd/Ctrl + Shift + Z: Redo');
console.log('');
console.log('💡 Tip: Click "Copy Link" to share your exact gradient settings!');
