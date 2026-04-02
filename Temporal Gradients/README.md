# Temporal Gradients

A high-performance WebGL-based tool for creating flowing, animated gradients with noise and whispy elements for brand design.

## Features

- **Real-time WebGL rendering** with GLSL shaders for smooth, performant animations
- **Temporal gradients** that flow and evolve over time
- **Advanced noise generation** using simplex noise and fractal Brownian motion (fBm)
- **Whispy, organic effects** created through domain warping
- **4-color gradient mixing** with smooth interpolation
- **Export capabilities** for static images (PNG) and animated videos (WebM)
- **Preset configurations** for quick starting points
- **Fully customizable parameters**

## Getting Started

### Running Locally

Simply open `index.html` in a modern web browser that supports WebGL (Chrome, Firefox, Safari, Edge).

```bash
# Option 1: Open directly
open index.html

# Option 2: Use a local server
python3 -m http.server 8000
# Then visit http://localhost:8000
```

## Controls

### Colors
- **Color 1-4**: Define the gradient color palette
- Colors are smoothly interpolated based on the noise field

### Animation
- **Flow Speed** (0-2): Controls the temporal evolution speed
- **Complexity** (1-8): Number of noise octaves (more = more detail, but slower)

### Noise & Whisps
- **Noise Intensity** (0-2): Strength of the noise effect
- **Noise Scale** (1-10): Size of noise features (lower = larger features)
- **Whisp Amount** (0-1): Intensity of domain warping for whispy effects
- **Flow Direction** (0-360°): Direction of the flowing movement

### Export
- **Export Image**: Captures the current frame as PNG
- **Export Video**: Records 10 seconds of animation as WebM
  - Click once to start recording
  - Click again to stop early
  - Auto-stops after 10 seconds

### Presets
Quick-start configurations:
- **Sunset Flow**: Warm, golden flowing gradients
- **Ocean Depths**: Cool blues with underwater feel
- **Aurora**: Northern lights-inspired colors
- **Cosmic**: Deep purples and cosmic vibes

## Keyboard Shortcuts

- **Space**: Pause/resume animation
- **Cmd/Ctrl + I**: Export image
- **Cmd/Ctrl + V**: Start/stop video recording

## Technical Details

### Architecture
- `index.html` - Main HTML structure and UI
- `styles.css` - Modern, dark-themed interface styling
- `shaders.js` - GLSL vertex and fragment shaders
- `gradient-engine.js` - WebGL engine and rendering logic
- `app.js` - UI controls, presets, and export functionality

### Shader Techniques
- **Simplex noise**: Smooth, continuous noise without directional artifacts
- **Fractal Brownian Motion (fBm)**: Layered noise for natural complexity
- **Domain warping**: Distorts the noise space for fluid, organic effects
- **Temporal animation**: Time-driven evolution of the noise field
- **Multi-color interpolation**: Smooth transitions through 4-color gradients

### Performance
- Runs at 60 FPS on modern hardware
- GPU-accelerated via WebGL
- Adjustable complexity for performance tuning
- Real-time parameter updates without recompilation

## Browser Compatibility

Requires WebGL support:
- Chrome/Edge 90+
- Firefox 88+
- Safari 14+

Video export requires MediaRecorder API:
- Chrome/Edge 49+
- Firefox 47+
- Safari 14.1+

## Customization Tips

1. **For subtle, professional gradients**: Lower noise intensity (0.3-0.7), fewer octaves (2-4)
2. **For dramatic, artistic effects**: High whisp amount (0.7-1.0), high complexity (6-8)
3. **For fast-paced energy**: High flow speed (1.0-2.0)
4. **For calm, meditative flows**: Low flow speed (0.1-0.3)

## Future Enhancements

Potential additions:
- Save/load custom presets
- More color slots (6-8 colors)
- Additional noise types (Worley, Voronoi)
- Particle systems overlay
- Blend mode options
- Custom resolution export
- GIF export option
- Real-time audio reactivity

## License

Free to use for personal and commercial projects.

---

Created with WebGL and GLSL shaders for maximum performance and visual quality.
