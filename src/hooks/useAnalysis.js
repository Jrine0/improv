/**
 * useAnalysis - Custom hook for speech analysis
 * Handles API calls and analysis state management
 */

import { useState, useCallback } from 'react';
import { analyzeAudio } from '../api/gemini';
import { blobToBase64 } from '../utils/audioUtils';
import { getPromptForMode } from '../utils/prompts';

export function useAnalysis() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);

  /**
   * Analyze audio recording
   * @param {Blob} audioBlob - Audio blob to analyze
   * @param {string} mode - Analysis mode (impromptu, rehearsal, interview)
   * @returns {Promise<Object>} Analysis result
   */
  const analyze = useCallback(async (audioBlob, mode) => {
    if (!audioBlob) {
      const errorMsg = 'No audio recording provided';
      setError(errorMsg);
      throw new Error(errorMsg);
    }

    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);
    setProgress(10);

    try {
      // Convert blob to base64
      setProgress(30);
      const audioBase64 = await blobToBase64(audioBlob);

      // Get appropriate prompt for mode
      setProgress(50);
      const systemPrompt = getPromptForMode(mode);

      // Get MIME type
      const mimeType = audioBlob.type || 'audio/webm';

      // Send to Gemini API
      setProgress(70);
      const result = await analyzeAudio(audioBase64, mimeType, systemPrompt);

      setProgress(100);
      setAnalysisResult(result);

      return result;

    } catch (err) {
      const errorMessage = err.message || 'Analysis failed. Please try again.';
      setError(errorMessage);
      throw err;

    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  /**
   * Reset analysis state
   */
  const reset = useCallback(() => {
    setIsAnalyzing(false);
    setAnalysisResult(null);
    setError(null);
    setProgress(0);
  }, []);

  return {
    isAnalyzing,
    analysisResult,
    error,
    progress,
    analyze,
    reset
  };
}