/**
 * Waveform - Audio visualization component
 * Displays real-time frequency bars using Canvas
 */

import { useRef, useEffect } from 'react';
import './Waveform.css';

export function Waveform({ audioData, isActive, barCount = 32 }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    // Set canvas size
    const updateCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
    };

    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);

    // Animation
    const animate = () => {
      const rect = canvas.getBoundingClientRect();
      const width = rect.width;
      const height = rect.height;

      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      const barWidth = width / barCount;
      const gap = 2;
      const actualBarWidth = barWidth - gap;

      // Create gradient
      const gradient = ctx.createLinearGradient(0, height, 0, 0);
      gradient.addColorStop(0, '#6366f1');
      gradient.addColorStop(0.5, '#8b5cf6');
      gradient.addColorStop(1, '#d946ef');

      // Draw bars
      for (let i = 0; i < barCount; i++) {
        const value = audioData[i] || 0;
        const barHeight = isActive
          ? (value / 255) * height * 0.9
          : (Math.sin(Date.now() / 500 + i * 0.3) + 1) * 2 + 4;

        const x = i * barWidth + gap / 2;
        const y = (height - barHeight) / 2;

        // Draw bar with rounded corners
        ctx.fillStyle = gradient;
        ctx.beginPath();
        const radius = Math.min(actualBarWidth / 2, barHeight / 2, 4);
        ctx.roundRect(x, y, actualBarWidth, barHeight, radius);
        ctx.fill();

        // Glow effect when active
        if (isActive && value > 100) {
          ctx.shadowColor = '#6366f1';
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', updateCanvasSize);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [audioData, isActive, barCount]);

  return (
    <div className="waveform-container">
      <canvas ref={canvasRef} className="waveform-canvas" />
    </div>
  );
}