/**
 * Gemini API client for speech analysis
 * Sends audio data and receives structured analysis
 */

const API_URL = '/api/gemini';

/**
 * Analyzes audio using Gemini API
 * @param {string} audioBase64 - Base64 encoded audio data
 * @param {string} mimeType - Audio MIME type (e.g., audio/webm)
 * @param {string} systemPrompt - System prompt for analysis mode
 * @returns {Promise<Object>} Analysis results
 */
export async function analyzeAudio(audioBase64, mimeType, systemPrompt) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('Gemini API key not configured. Please add VITE_GEMINI_API_KEY to your .env file.');
  }

  if (!audioBase64) {
    throw new Error('No audio data provided for analysis.');
  }

  const requestBody = {
    audioBase64,
    mimeType,
    systemPrompt,
    apiKey
  };

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMessage = errorData?.error?.message || errorData?.error || `API request failed with status ${response.status}`;

      if (response.status === 401 || response.status === 403) {
        throw new Error('Invalid or expired API key. Please check your VITE_GEMINI_API_KEY.');
      }

      if (response.status === 429) {
        throw new Error('API rate limit exceeded. Please wait a moment and try again.');
      }

      throw new Error(errorMessage);
    }

    const data = await response.json();

    // Extract response text from Gemini's response structure
    const responseText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!responseText) {
      throw new Error('No response received from Gemini API.');
    }

    // Parse the JSON response
    let analysisResult;
    try {
      analysisResult = JSON.parse(responseText);
    } catch (parseError) {
      console.error('Failed to parse API response:', responseText);
      throw new Error('Failed to parse analysis results. Please try again.');
    }

    // Validate required fields
    const requiredFields = ['transcript', 'pace_wpm', 'clarity_score', 'confidence_score', 'filler_words', 'top_tips'];
    const missingFields = requiredFields.filter(field => !(field in analysisResult));

    if (missingFields.length > 0) {
      console.warn('Missing fields in analysis response:', missingFields);
      // Provide defaults for missing fields
      analysisResult = {
        transcript: analysisResult.transcript || '',
        pace_wpm: analysisResult.pace_wpm ?? 0,
        clarity_score: analysisResult.clarity_score ?? 0,
        confidence_score: analysisResult.confidence_score ?? 0,
        filler_words: analysisResult.filler_words || [],
        top_tips: analysisResult.top_tips || []
      };
    }

    return analysisResult;

  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Network error. Please check your internet connection and try again.');
    }
    throw error;
  }
}

/**
 * Validates analysis result structure
 * @param {Object} result - Analysis result to validate
 * @returns {boolean} Whether the result is valid
 */
export function validateAnalysisResult(result) {
  if (!result || typeof result !== 'object') return false;

  return (
    typeof result.transcript === 'string' &&
    typeof result.pace_wpm === 'number' &&
    typeof result.clarity_score === 'number' &&
    typeof result.confidence_score === 'number' &&
    Array.isArray(result.filler_words) &&
    Array.isArray(result.top_tips)
  );
}
