// Vertex Shader - Simple passthrough
const vertexShaderSource = `
    attribute vec4 position;
    void main() {
        gl_Position = position;
    }
`;

// Fragment Shader - Localized color clouds that fade to white
const fragmentShaderSource = `
    precision highp float;

    uniform vec2 resolution;
    uniform float time;
    uniform vec3 color1;
    uniform vec3 color2;
    uniform vec3 color3;
    uniform vec3 color4;
    uniform float speed;
    uniform float seed;
    uniform float noiseIntensity;
    uniform float noiseScale;
    uniform float whispAmount;
    uniform float complexity;
    uniform float flowDirection;
    uniform float positionX;
    uniform float positionY;
    uniform float noiseTexture;
    uniform float edgeWhisps;
    uniform float maskLeft;
    uniform float maskRight;
    uniform float maskTop;
    uniform float maskBottom;
    uniform float maskStrength;
    uniform float maskSoftness;
    uniform float maskTexture;

    // Simplex noise
    vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
    vec3 permute(vec3 x) { return mod289(((x*34.0)+1.0)*x); }

    float snoise(vec2 v) {
        const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                           -0.577350269189626, 0.024390243902439);
        vec2 i  = floor(v + dot(v, C.yy));
        vec2 x0 = v - i + dot(i, C.xx);
        vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
        vec4 x12 = x0.xyxy + C.xxzz;
        x12.xy -= i1;
        i = mod289(i);
        vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
        vec3 m = max(0.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.0);
        m = m*m; m = m*m;
        vec3 x = 2.0 * fract(p * C.www) - 1.0;
        vec3 h = abs(x) - 0.5;
        vec3 ox = floor(x + 0.5);
        vec3 a0 = x - ox;
        m *= 1.79284291400159 - 0.85373472095314 * (a0*a0 + h*h);
        vec3 g;
        g.x  = a0.x  * x0.x  + h.x  * x0.y;
        g.yz = a0.yz * x12.xz + h.yz * x12.yw;
        return 130.0 * dot(m, g);
    }

    // Soft FBM
    float fbm(vec2 p, float t) {
        float value = 0.0;
        float amplitude = 0.5;
        float frequency = 1.0;

        int octaves = int(min(complexity, 8.0));
        for(int i = 0; i < 8; i++) {
            if(i >= octaves) break;
            value += amplitude * snoise(p * frequency + t);
            frequency *= 2.0;
            amplitude *= 0.5;
        }
        return value;
    }

    // Gentle domain warping
    vec2 softWarp(vec2 p, float t) {
        float angle = radians(flowDirection);
        vec2 flowDir = vec2(cos(angle), sin(angle));

        vec2 q = vec2(
            fbm(p * 0.5, t * 0.3),
            fbm(p * 0.5 + vec2(5.2, 1.3), t * 0.3)
        );

        vec2 r = vec2(
            fbm(p + q * 2.0 + flowDir * t * 0.5, t * 0.2),
            fbm(p + q * 2.0 - flowDir * t * 0.5, t * 0.2)
        );

        return p + r * whispAmount * 0.5;
    }

    // Create a soft color cloud that fades out with optional directional whisps
    float colorCloud(vec2 uv, vec2 center, float radius, float softness, float t, float whispStrength) {
        vec2 offset = uv - center;
        float dist = length(offset);

        // Base edge noise for organic shape
        float edgeNoise = fbm(offset * 3.0, t) * 0.2;

        // Add directional whisps at edges if enabled
        if(whispStrength > 0.0) {
            // Get flow direction
            float angle = radians(flowDirection);
            vec2 flowDir = vec2(cos(angle), sin(angle));

            // Calculate how much we're in the flow direction
            float flowAlignment = dot(normalize(offset), flowDir);

            // Create stretching effect in flow direction
            float stretchAmount = smoothstep(radius - softness, radius + softness * 2.0, dist);

            // Directional noise that creates wind-blown streaks
            float streakNoise1 = fbm(vec2(dot(offset, flowDir) * 4.0, dot(offset, vec2(-flowDir.y, flowDir.x)) * 1.5) + t, t * 0.8);
            float streakNoise2 = fbm(vec2(dot(offset, flowDir) * 8.0, dot(offset, vec2(-flowDir.y, flowDir.x)) * 2.5) + t * 1.2, t * 1.0);

            // Combine streaks
            float streaks = (streakNoise1 * 0.6 + streakNoise2 * 0.4) * 0.5 + 0.5;

            // Apply streaking in flow direction at edges
            float whispEffect = streaks * stretchAmount * whispStrength;

            // Only stretch in positive flow direction
            if(flowAlignment > 0.0) {
                dist -= whispEffect * flowAlignment * softness * 1.5;
            }
        }

        dist += edgeNoise;

        // Soft falloff
        float cloud = smoothstep(radius + softness, radius - softness, dist);
        return cloud;
    }

    void main() {
        vec2 uv = (gl_FragCoord.xy - 0.5 * resolution.xy) / resolution.y;
        float t = time * speed;

        // Apply seed offset to shift the entire noise field
        vec2 seedOffset = vec2(seed * 0.0001, seed * 0.00013);

        // Apply gentle warping (invert scale so higher = larger features)
        float invertedScale = 10.0 / noiseScale;
        vec2 warpedUV = softWarp((uv + seedOffset) * invertedScale, t);

        // Create multiple flowing color clouds
        float angle = radians(flowDirection);
        vec2 flowDir = vec2(cos(angle), sin(angle));

        // Base position offset from controls
        vec2 baseOffset = vec2(positionX, -positionY) * 0.8;

        // Animated cloud centers relative to base position
        vec2 center1 = baseOffset + vec2(
            sin(t * 0.3) * 0.3 + cos(t * 0.2) * 0.15,
            cos(t * 0.25) * 0.25 + sin(t * 0.15) * 0.1
        ) + flowDir * t * 0.1;

        vec2 center2 = baseOffset + vec2(
            sin(t * 0.35 + 2.0) * 0.35 - 0.1,
            cos(t * 0.28 + 2.0) * 0.3
        ) + flowDir * t * 0.12;

        vec2 center3 = baseOffset + vec2(
            sin(t * 0.28 + 4.0) * 0.25 + 0.15,
            cos(t * 0.32 + 4.0) * 0.35 - 0.1
        ) + flowDir * t * 0.08;

        vec2 center4 = baseOffset + vec2(
            sin(t * 0.32 + 6.0) * 0.3,
            cos(t * 0.26 + 6.0) * 0.2 + 0.15
        ) + flowDir * t * 0.15;

        // Create soft clouds with different sizes
        float cloudSize = 0.5 + noiseIntensity * 0.3;
        float softness = 0.4 + whispAmount * 0.3;

        float cloud1 = colorCloud(warpedUV, center1, cloudSize * 0.8, softness, t, edgeWhisps);
        float cloud2 = colorCloud(warpedUV, center2, cloudSize * 1.0, softness * 1.2, t + 1.0, edgeWhisps);
        float cloud3 = colorCloud(warpedUV, center3, cloudSize * 0.7, softness * 0.9, t + 2.0, edgeWhisps);
        float cloud4 = colorCloud(warpedUV, center4, cloudSize * 0.9, softness * 1.1, t + 3.0, edgeWhisps);

        // Blend colors based on cloud strength
        vec3 finalColor = vec3(0.11, 0.13, 0.16); // Dark background #1C2128

        // Add each color cloud
        finalColor = mix(finalColor, color1, cloud1 * 0.8);
        finalColor = mix(finalColor, color2, cloud2 * 0.8);
        finalColor = mix(finalColor, color3, cloud3 * 0.8);
        finalColor = mix(finalColor, color4, cloud4 * 0.8);

        // Calculate edge regions where gradient fades out
        float totalCoverage = clamp(cloud1 + cloud2 + cloud3 + cloud4, 0.0, 1.0);

        // Subtle variation from whisp amount (keeps edges organic)
        float edgeMask = smoothstep(0.0, 0.3, totalCoverage) * smoothstep(0.9, 0.5, totalCoverage);
        float subtleNoise = snoise(warpedUV * 5.0 + t) * 0.03;
        finalColor += subtleNoise * edgeMask * whispAmount * 0.3;

        // Add controllable grain texture
        if(noiseTexture > 0.0) {
            // Multi-scale grain for organic feel
            float grain1 = snoise(gl_FragCoord.xy * 0.8 + seedOffset * 100.0) * 0.06;
            float grain2 = snoise(gl_FragCoord.xy * 0.3 + t * 0.5 + seedOffset * 100.0) * 0.04;
            float grain3 = snoise(gl_FragCoord.xy * 1.5 + t * 0.3 + seedOffset * 100.0) * 0.025;
            float grain = (grain1 + grain2 + grain3) * noiseTexture;

            // Apply grain more strongly where colors exist
            finalColor += grain * (0.4 + totalCoverage * 0.6);
        }

        finalColor = clamp(finalColor, 0.0, 1.0);

        // Apply directional masks with soft textured fade (can combine multiple)
        if(maskStrength > 0.0 && (maskLeft + maskRight + maskTop + maskBottom) > 0.0) {
            vec3 bgColor = vec3(0.11, 0.13, 0.16);

            // Base noise for subtle variation
            float baseNoise = fbm(uv * 3.0, t * 0.5) * 0.2;

            // Additional whispy sweeps for mask edges if enabled - like wind-blown snow
            float whispyNoise = 0.0;
            if(maskTexture > 0.0) {
                // Get flow direction for directional sweeps
                float angle = radians(flowDirection);
                vec2 flowDir = vec2(cos(angle), sin(angle));

                // Large, flowing sweeps in wind direction
                vec2 flowUV = vec2(
                    dot(uv, flowDir) * 0.8,
                    dot(uv, vec2(-flowDir.y, flowDir.x)) * 2.0
                );

                // Low-frequency noise for long, smooth drifts
                float drift1 = fbm(flowUV * 1.0 + t * 0.3, t * 0.4) * 0.6;
                float drift2 = fbm(flowUV * 0.5 + vec2(3.2, 1.1), t * 0.2) * 0.4;

                // Combine for elongated, wind-swept effect
                whispyNoise = (drift1 + drift2) * maskTexture * 0.8;
            }

            float combinedNoise = baseNoise + whispyNoise;

            float combinedMask = 1.0;

            // Left mask (fade out towards left, keep right)
            if(maskLeft > 0.0) {
                float leftDist = uv.x + combinedNoise * maskSoftness;
                float leftFade = smoothstep(-1.0 * maskSoftness, 1.0 * maskSoftness, leftDist);
                combinedMask *= mix(1.0, leftFade, maskLeft);
            }

            // Right mask (fade out towards right, keep left)
            if(maskRight > 0.0) {
                float rightDist = -uv.x + combinedNoise * maskSoftness;
                float rightFade = smoothstep(-1.0 * maskSoftness, 1.0 * maskSoftness, rightDist);
                combinedMask *= mix(1.0, rightFade, maskRight);
            }

            // Top mask (fade out towards top, keep bottom)
            if(maskTop > 0.0) {
                float topDist = -uv.y + combinedNoise * maskSoftness;
                float topFade = smoothstep(-1.0 * maskSoftness, 1.0 * maskSoftness, topDist);
                combinedMask *= mix(1.0, topFade, maskTop);
            }

            // Bottom mask (fade out towards bottom, keep top)
            if(maskBottom > 0.0) {
                float bottomDist = uv.y + combinedNoise * maskSoftness;
                float bottomFade = smoothstep(-1.0 * maskSoftness, 1.0 * maskSoftness, bottomDist);
                combinedMask *= mix(1.0, bottomFade, maskBottom);
            }

            // Apply combined mask with strength
            finalColor = mix(bgColor, finalColor, mix(1.0, combinedMask, maskStrength));
        }

        gl_FragColor = vec4(finalColor, 1.0);
    }
`;

// Export shaders
window.shaders = {
    vertex: vertexShaderSource,
    fragment: fragmentShaderSource
};
