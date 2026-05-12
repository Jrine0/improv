/**
 * Dither - Optimized animated wave dither background effect
 * Uses WebGL for GPU-accelerated rendering
 */

import { useRef, useEffect, useCallback } from 'react';
import './Dither.css';

// Vertex shader - simple pass-through
const vertexShaderSource = `
  attribute vec2 a_position;
  varying vec2 v_uv;

  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

// Fragment shader - wave dither effect
const fragmentShaderSource = `
  precision highp float;

  varying vec2 v_uv;

  uniform float u_time;
  uniform vec2 u_resolution;
  uniform vec2 u_mouse;
  uniform float u_mouseRadius;
  uniform vec3 u_waveColor;
  uniform float u_waveAmplitude;
  uniform float u_waveFrequency;
  uniform float u_waveSpeed;
  uniform int u_colorNum;
  uniform bool u_enableMouse;

  // Quantize a value to limited color steps (dithering simulation)
  float quantize(float val, float steps) {
    return floor(val * steps + 0.5) / steps;
  }

  void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / u_resolution.y;
    vec2 uvAspect = vec2(uv.x * aspect, uv.y);

    // Multiple wave layers
    float wave1 = sin(uv.x * 3.14159 * 2.0 * u_waveFrequency + u_time * u_waveSpeed) * u_waveAmplitude;
    float wave2 = sin(uv.y * 3.14159 * 2.0 * u_waveFrequency * 0.7 + u_time * u_waveSpeed * 0.8) * u_waveAmplitude * 0.5;
    float wave3 = sin((uv.x + uv.y) * 3.14159 * u_waveFrequency + u_time * u_waveSpeed * 1.2) * u_waveAmplitude * 0.3;

    float waveValue = (wave1 + wave2 + wave3 + 1.0) * 0.5;
    waveValue = clamp(waveValue, 0.0, 1.0);

    // Mouse interaction
    if (u_enableMouse) {
      vec2 mouseUV = u_mouse / u_resolution;
      mouseUV.x *= aspect;
      float dist = distance(uvAspect, mouseUV);
      float maxDist = u_mouseRadius;
      if (dist < maxDist) {
        float influence = 1.0 - (dist / maxDist);
        waveValue += influence * 0.4;
        waveValue = clamp(waveValue, 0.0, 1.0);
      }
    }

    // Create dithered color
    float steps = float(u_colorNum);
    vec3 col = vec3(0.0);

    // Quantize wave value for dithering effect
    float dither = waveValue;
    if (mod(gl_FragCoord.x + gl_FragCoord.y, 2.0) < 1.0 && abs(waveValue - 0.5) < 0.15) {
      dither += 0.08 * (waveValue - 0.5);
    }

    dither = quantize(dither, steps * 2.0);

    // Build color from wave
    col.r = quantize(u_waveColor.r * dither, steps);
    col.g = quantize(u_waveColor.g * dither * 0.8, steps);
    col.b = quantize(u_waveColor.b * (0.5 + dither * 0.5), steps);

    // Add subtle noise for texture
    float noise = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    col += (noise - 0.5) * 0.02;

    gl_FragColor = vec4(col, 1.0);
  }
`;

export function Dither({
  waveColor = [0.32, 0.15, 1],
  disableAnimation = false,
  enableMouseInteraction = true,
  mouseRadius = 1,
  colorNum = 9,
  waveAmplitude = 0.25,
  waveFrequency = 3.5,
  waveSpeed = 0.03,
  className = ''
}) {
  const canvasRef = useRef(null);
  const glRef = useRef(null);
  const programRef = useRef(null);
  const animationRef = useRef(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const timeRef = useRef(0);
  const uniformsRef = useRef({});

  // Compile shader
  const compileShader = useCallback((gl, source, type) => {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);

    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error('Shader compile error:', gl.getShaderInfoLog(shader));
      gl.deleteShader(shader);
      return null;
    }
    return shader;
  }, []);

  // Create WebGL program
  const createProgram = useCallback((gl) => {
    const vertexShader = compileShader(gl, vertexShaderSource, gl.VERTEX_SHADER);
    const fragmentShader = compileShader(gl, fragmentShaderSource, gl.FRAGMENT_SHADER);

    if (!vertexShader || !fragmentShader) return null;

    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Program link error:', gl.getProgramInfoLog(program));
      return null;
    }

    return program;
  }, [compileShader]);

  // Draw frame
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const gl = glRef.current;
    const program = programRef.current;

    if (!canvas || !gl || !program) return;

    // Update time
    if (!disableAnimation) {
      timeRef.current += 1;
    }

    // Set viewport
    gl.viewport(0, 0, canvas.width, canvas.height);

    // Use program
    gl.useProgram(program);

    // Set uniforms
    gl.uniform1f(uniformsRef.current.time, timeRef.current);
    gl.uniform2f(uniformsRef.current.resolution, canvas.width, canvas.height);
    gl.uniform2f(uniformsRef.current.mouse, mouseRef.current.x, mouseRef.current.y);
    gl.uniform1f(uniformsRef.current.mouseRadius, mouseRadius);
    gl.uniform3f(uniformsRef.current.waveColor, waveColor[0], waveColor[1], waveColor[2]);
    gl.uniform1f(uniformsRef.current.waveAmplitude, waveAmplitude);
    gl.uniform1f(uniformsRef.current.waveFrequency, waveFrequency);
    gl.uniform1f(uniformsRef.current.waveSpeed, waveSpeed);
    gl.uniform1i(uniformsRef.current.colorNum, colorNum);
    gl.uniform1i(uniformsRef.current.enableMouse, enableMouseInteraction ? 1 : 0);

    // Draw
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }, [disableAnimation, mouseRadius, waveColor, waveAmplitude, waveFrequency, waveSpeed, colorNum, enableMouseInteraction]);

  // Animate loop
  const animate = useCallback(() => {
    draw();
    if (!disableAnimation) {
      animationRef.current = requestAnimationFrame(animate);
    }
  }, [draw, disableAnimation]);

  // Initialize WebGL
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) {
      console.error('WebGL not supported');
      return;
    }
    glRef.current = gl;

    // Create program
    const program = createProgram(gl);
    if (!program) return;
    programRef.current = program;

    // Create fullscreen quad
    const vertices = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
       1,  1
    ]);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    const positionLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(positionLoc);
    gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

    // Get uniform locations
    uniformsRef.current = {
      time: gl.getUniformLocation(program, 'u_time'),
      resolution: gl.getUniformLocation(program, 'u_resolution'),
      mouse: gl.getUniformLocation(program, 'u_mouse'),
      mouseRadius: gl.getUniformLocation(program, 'u_mouseRadius'),
      waveColor: gl.getUniformLocation(program, 'u_waveColor'),
      waveAmplitude: gl.getUniformLocation(program, 'u_waveAmplitude'),
      waveFrequency: gl.getUniformLocation(program, 'u_waveFrequency'),
      waveSpeed: gl.getUniformLocation(program, 'u_waveSpeed'),
      colorNum: gl.getUniformLocation(program, 'u_colorNum'),
      enableMouse: gl.getUniformLocation(program, 'u_enableMouse')
    };

    // Handle resize
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      draw();
    };

    resize();
    window.addEventListener('resize', resize);

    // Mouse handlers
    const handleMouseMove = (e) => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      mouseRef.current = {
        x: (e.clientX - rect.left) * dpr,
        y: (rect.height - (e.clientY - rect.top)) * dpr
      };
    };

    const handleMouseLeave = () => {
      mouseRef.current = { x: -1000, y: -1000 };
    };

    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', handleMouseLeave);

    // Start animation
    if (!disableAnimation) {
      animationRef.current = requestAnimationFrame(animate);
    } else {
      draw();
    }

    return () => {
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('mousemove', handleMouseMove);
      canvas.removeEventListener('mouseleave', handleMouseLeave);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      gl.deleteProgram(program);
      gl.deleteBuffer(buffer);
    };
  }, [createProgram, draw, animate, disableAnimation]);

  return (
    <canvas
      ref={canvasRef}
      className={`dither-canvas ${className}`}
    />
  );
}

export default Dither;