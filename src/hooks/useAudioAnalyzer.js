/**
 * useAudioAnalyzer - Hook for Web Audio API waveform visualization
 */

import { useState, useRef, useCallback, useEffect } from 'react';

export function useAudioAnalyzer(stream) {
  const [audioData, setAudioData] = useState(new Uint8Array(64));
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const sourceRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Initialize audio analyzer when stream changes
  useEffect(() => {
    if (!stream) {
      setAudioData(new Uint8Array(64));
      setIsAnalyzing(false);
      return;
    }

    try {
      // Create audio context
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      audioContextRef.current = audioContext;

      // Create analyser node
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 128; // 64 frequency bins
      analyser.smoothingTimeConstant = 0.8;
      analyserRef.current = analyser;

      // Connect source to analyser
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      sourceRef.current = source;

      // Start animation loop
      setIsAnalyzing(true);
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const updateData = () => {
        if (analyserRef.current) {
          analyser.getByteFrequencyData(dataArray);
          setAudioData(new Uint8Array(dataArray));
          animationFrameRef.current = requestAnimationFrame(updateData);
        }
      };
      updateData();

    } catch (err) {
      console.error('Error initializing audio analyzer:', err);
    }

    // Cleanup
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
      setIsAnalyzing(false);
    };
  }, [stream]);

  /**
   * Get normalized audio levels for visualization
   * @returns {Array} Normalized values 0-1
   */
  const getLevels = useCallback(() => {
    const levels = [];
    for (let i = 0; i < 32; i++) {
      // Take every other frequency bin and normalize
      const value = audioData[i * 2] / 255;
      levels.push(value);
    }
    return levels;
  }, [audioData]);

  return {
    audioData,
    isAnalyzing,
    getLevels
  };
}