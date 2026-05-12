/**
 * CircularScore - Animated circular progress indicator
 * Displays scores with animated number counting
 */

import { useState, useEffect, useRef } from 'react';
import './CircularScore.css';

export function CircularScore({
  score,
  label,
  size = 'medium',
  showLabel = true,
  color = 'primary',
  animate = true
}) {
  const [displayScore, setDisplayScore] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const componentRef = useRef(null);

  // Intersection observer for scroll-triggered animation
  useEffect(() => {
    if (!animate || !componentRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setHasAnimated(true);
            animateScore();
          }
        });
      },
      { threshold: 0.3 }
    );

    observer.observe(componentRef.current);

    return () => observer.disconnect();
  }, [animate, hasAnimated]);

  // Also animate immediately if visible
  useEffect(() => {
    if (!animate || hasAnimated) return;

    const timer = setTimeout(() => {
      setHasAnimated(true);
      animateScore();
    }, 100);

    return () => clearTimeout(timer);
  }, [animate]);

  const animateScore = () => {
    const duration = 1500;
    const steps = 60;
    const increment = score / steps;
    let current = 0;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      current = Math.min(Math.round(increment * step), score);
      setDisplayScore(current);

      if (step >= steps) {
        clearInterval(timer);
        setDisplayScore(score);
      }
    }, duration / steps);
  };

  const sizeMap = {
    small: 60,
    medium: 100,
    large: 140
  };

  const dimension = sizeMap[size] || sizeMap.medium;
  const strokeWidth = size === 'small' ? 4 : size === 'large' ? 8 : 6;
  const radius = (dimension - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (displayScore / 100) * circumference;

  const colorMap = {
    primary: ['#6366f1', '#8b5cf6'],
    success: ['#22c55e', '#10b981'],
    warning: ['#f59e0b', '#f97316'],
    error: ['#ef4444', '#f43f5e']
  };

  const gradientId = `score-gradient-${label?.replace(/\s/g, '-') || Math.random().toString(36).substr(2, 9)}`;
  const [colorStart, colorEnd] = colorMap[color] || colorMap.primary;

  return (
    <div
      ref={componentRef}
      className={`circular-score circular-score--${size}`}
      style={{ width: dimension, height: dimension }}
    >
      <svg
        viewBox={`0 0 ${dimension} ${dimension}`}
        className="circular-score__svg"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={colorStart} />
            <stop offset="100%" stopColor={colorEnd} />
          </linearGradient>
        </defs>

        {/* Background circle */}
        <circle
          cx={dimension / 2}
          cy={dimension / 2}
          r={radius}
          fill="none"
          stroke="var(--glass-border)"
          strokeWidth={strokeWidth}
        />

        {/* Progress circle */}
        <circle
          cx={dimension / 2}
          cy={dimension / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="circular-score__progress"
          transform={`rotate(-90 ${dimension / 2} ${dimension / 2})`}
        />
      </svg>

      <div className="circular-score__content">
        <span className="circular-score__value">{displayScore}</span>
        {showLabel && label && (
          <span className="circular-score__label">{label}</span>
        )}
      </div>
    </div>
  );
}