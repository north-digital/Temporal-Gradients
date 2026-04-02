class GradientEngine {
    constructor(canvas) {
        this.canvas = canvas;
        this.gl = canvas.getContext('webgl', { preserveDrawingBuffer: true });

        if (!this.gl) {
            throw new Error('WebGL not supported');
        }

        this.accumulatedTime = 0;
        this.lastFrameTime = null;
        this.pausedAtTime = 0;
        this.isPaused = true;
        this.isAnimating = false;

        // Default parameters - user's preferred baseline
        this.params = {
            color1: [0.85, 0.70, 0.95], // Soft purple
            color2: [0.95, 0.60, 0.75], // Soft pink
            color3: [1.0, 0.65, 0.50], // Soft orange
            color4: [0.98, 0.88, 0.92], // Light peachy
            speed: 0.1, // Animation speed when playing
            seed: Math.random() * 10000,
            noiseIntensity: 2.0,
            noiseScale: 5.0,
            whispAmount: 1.0,
            complexity: 1.0,
            flowDirection: 45.0, // Fixed internal value
            positionX: 0.0,
            positionY: 0.0,
            noiseTexture: 1.0,
            edgeWhisps: 1.0,
            maskLeft: 0.0,
            maskRight: 0.0,
            maskTop: 0.0,
            maskBottom: 0.0,
            maskStrength: 1.0,
            maskSoftness: 0.7,
            maskTexture: 0.0
        };

        this.init();
    }

    init() {
        const gl = this.gl;

        // Create shaders
        const vertexShader = this.createShader(gl.VERTEX_SHADER, window.shaders.vertex);
        const fragmentShader = this.createShader(gl.FRAGMENT_SHADER, window.shaders.fragment);

        // Create program
        this.program = this.createProgram(vertexShader, fragmentShader);

        // Get attribute and uniform locations
        this.positionLocation = gl.getAttribLocation(this.program, 'position');
        this.uniformLocations = {
            resolution: gl.getUniformLocation(this.program, 'resolution'),
            time: gl.getUniformLocation(this.program, 'time'),
            color1: gl.getUniformLocation(this.program, 'color1'),
            color2: gl.getUniformLocation(this.program, 'color2'),
            color3: gl.getUniformLocation(this.program, 'color3'),
            color4: gl.getUniformLocation(this.program, 'color4'),
            speed: gl.getUniformLocation(this.program, 'speed'),
            seed: gl.getUniformLocation(this.program, 'seed'),
            noiseIntensity: gl.getUniformLocation(this.program, 'noiseIntensity'),
            noiseScale: gl.getUniformLocation(this.program, 'noiseScale'),
            whispAmount: gl.getUniformLocation(this.program, 'whispAmount'),
            complexity: gl.getUniformLocation(this.program, 'complexity'),
            flowDirection: gl.getUniformLocation(this.program, 'flowDirection'),
            positionX: gl.getUniformLocation(this.program, 'positionX'),
            positionY: gl.getUniformLocation(this.program, 'positionY'),
            noiseTexture: gl.getUniformLocation(this.program, 'noiseTexture'),
            edgeWhisps: gl.getUniformLocation(this.program, 'edgeWhisps'),
            maskLeft: gl.getUniformLocation(this.program, 'maskLeft'),
            maskRight: gl.getUniformLocation(this.program, 'maskRight'),
            maskTop: gl.getUniformLocation(this.program, 'maskTop'),
            maskBottom: gl.getUniformLocation(this.program, 'maskBottom'),
            maskStrength: gl.getUniformLocation(this.program, 'maskStrength'),
            maskSoftness: gl.getUniformLocation(this.program, 'maskSoftness'),
            maskTexture: gl.getUniformLocation(this.program, 'maskTexture')
        };

        // Create buffer for full-screen quad
        this.positionBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer);
        const positions = new Float32Array([
            -1, -1,
             1, -1,
            -1,  1,
             1,  1
        ]);
        gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

        // Resize canvas
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    createShader(type, source) {
        const gl = this.gl;
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);

        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            console.error('Shader compilation error:', gl.getShaderInfoLog(shader));
            gl.deleteShader(shader);
            return null;
        }

        return shader;
    }

    createProgram(vertexShader, fragmentShader) {
        const gl = this.gl;
        const program = gl.createProgram();
        gl.attachShader(program, vertexShader);
        gl.attachShader(program, fragmentShader);
        gl.linkProgram(program);

        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            console.error('Program linking error:', gl.getProgramInfoLog(program));
            gl.deleteProgram(program);
            return null;
        }

        return program;
    }

    resize() {
        const displayWidth = this.canvas.clientWidth;
        const displayHeight = this.canvas.clientHeight;

        if (this.canvas.width !== displayWidth || this.canvas.height !== displayHeight) {
            this.canvas.width = displayWidth;
            this.canvas.height = displayHeight;
            this.gl.viewport(0, 0, displayWidth, displayHeight);
        }
    }

    setCanvasSize(width, height) {
        this.canvas.width = width;
        this.canvas.height = height;
        this.gl.viewport(0, 0, width, height);
    }

    hexToRgb(hex) {
        const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
        return result ? [
            parseInt(result[1], 16) / 255,
            parseInt(result[2], 16) / 255,
            parseInt(result[3], 16) / 255
        ] : [0, 0, 0];
    }

    updateParam(name, value) {
        if (name.startsWith('color')) {
            this.params[name] = this.hexToRgb(value);
        } else {
            this.params[name] = parseFloat(value);
        }
    }

    toggleAnimation(isAnimated) {
        const wasPaused = this.isPaused;
        this.isPaused = !isAnimated;

        if (!wasPaused && this.isPaused) {
            // Entering pause - store current time to freeze at
            this.pausedAtTime = this.accumulatedTime;
            console.log('Pausing at time:', this.pausedAtTime);
        } else if (wasPaused && !this.isPaused) {
            // Resuming - start from where we paused
            this.lastFrameTime = null; // Will be set fresh on next frame
            console.log('Resuming from time:', this.pausedAtTime);
        }
    }

    render() {
        const gl = this.gl;

        // Handle time - freeze when paused, accumulate when animating
        const now = Date.now();
        let time;

        if (this.isPaused) {
            // Use frozen time when paused - don't update anything
            time = this.pausedAtTime;
        } else {
            // Accumulate time when animating
            if (this.lastFrameTime !== null) {
                const deltaTime = (now - this.lastFrameTime) / 1000;
                this.accumulatedTime += deltaTime;
            }
            this.lastFrameTime = now;
            this.pausedAtTime = this.accumulatedTime; // Keep pausedAtTime in sync
            time = this.accumulatedTime;
        }

        // Clear canvas
        gl.clearColor(0, 0, 0, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);

        // Use program
        gl.useProgram(this.program);

        // Set up position attribute
        gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer);
        gl.enableVertexAttribArray(this.positionLocation);
        gl.vertexAttribPointer(this.positionLocation, 2, gl.FLOAT, false, 0, 0);

        // Set uniforms
        gl.uniform2f(this.uniformLocations.resolution, this.canvas.width, this.canvas.height);
        gl.uniform1f(this.uniformLocations.time, time);
        gl.uniform3fv(this.uniformLocations.color1, this.params.color1);
        gl.uniform3fv(this.uniformLocations.color2, this.params.color2);
        gl.uniform3fv(this.uniformLocations.color3, this.params.color3);
        gl.uniform3fv(this.uniformLocations.color4, this.params.color4);
        gl.uniform1f(this.uniformLocations.speed, this.params.speed);
        gl.uniform1f(this.uniformLocations.seed, this.params.seed);
        gl.uniform1f(this.uniformLocations.noiseIntensity, this.params.noiseIntensity);
        gl.uniform1f(this.uniformLocations.noiseScale, this.params.noiseScale);
        gl.uniform1f(this.uniformLocations.whispAmount, this.params.whispAmount);
        gl.uniform1f(this.uniformLocations.complexity, this.params.complexity);
        gl.uniform1f(this.uniformLocations.flowDirection, this.params.flowDirection);
        gl.uniform1f(this.uniformLocations.positionX, this.params.positionX);
        gl.uniform1f(this.uniformLocations.positionY, this.params.positionY);
        gl.uniform1f(this.uniformLocations.noiseTexture, this.params.noiseTexture);
        gl.uniform1f(this.uniformLocations.edgeWhisps, this.params.edgeWhisps);
        gl.uniform1f(this.uniformLocations.maskLeft, this.params.maskLeft);
        gl.uniform1f(this.uniformLocations.maskRight, this.params.maskRight);
        gl.uniform1f(this.uniformLocations.maskTop, this.params.maskTop);
        gl.uniform1f(this.uniformLocations.maskBottom, this.params.maskBottom);
        gl.uniform1f(this.uniformLocations.maskStrength, this.params.maskStrength);
        gl.uniform1f(this.uniformLocations.maskSoftness, this.params.maskSoftness);
        gl.uniform1f(this.uniformLocations.maskTexture, this.params.maskTexture);

        // Draw
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

        // Continue animation
        if (this.isAnimating) {
            requestAnimationFrame(() => this.render());
        }
    }

    start() {
        if (!this.isAnimating) {
            this.isAnimating = true;
            this.render();
        }
    }

    stop() {
        this.isAnimating = false;
    }

    captureFrame() {
        return this.canvas.toDataURL('image/png');
    }

    // Get current state as JSON
    getState() {
        return {
            params: { ...this.params },
            canvasWidth: this.canvas.width,
            canvasHeight: this.canvas.height
        };
    }

    // Load state from JSON
    loadState(state) {
        // Update canvas size
        if (state.canvasWidth && state.canvasHeight) {
            this.setCanvasSize(state.canvasWidth, state.canvasHeight);
        }

        // Update all parameters
        Object.keys(state.params).forEach(key => {
            if (key.startsWith('color')) {
                this.params[key] = state.params[key];
            } else {
                this.params[key] = state.params[key];
            }
        });
    }
}

window.GradientEngine = GradientEngine;
