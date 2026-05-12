/**
 * Audio utility functions for recording and processing
 */

/**
 * Convert audio blob to base64 string
 * @param {Blob} blob - Audio blob to convert
 * @returns {Promise<string>} Base64 encoded audio
 */
export async function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // Remove the data URL prefix to get raw base64
      const base64 = reader.result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to convert audio to base64'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Get supported MIME type for recording
 * @returns {string} Best supported MIME type
 */
export function getSupportedMimeType() {
  const mimeTypes = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/ogg;codecs=opus',
    'audio/mp4',
    'audio/wav'
  ];

  for (const mimeType of mimeTypes) {
    if (MediaRecorder.isTypeSupported(mimeType)) {
      return mimeType;
    }
  }

  return 'audio/webm'; // Fallback
}

/**
 * Format duration in seconds to MM:SS
 * @param {number} seconds - Duration in seconds
 * @returns {string} Formatted duration
 */
export function formatDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Get average WPM rating description
 * @param {number} wpm - Words per minute
 * @returns {Object} Rating info
 */
export function getWPMRating(wpm) {
  if (wpm < 100) {
    return {
      label: 'Slow',
      description: 'Consider speaking a bit faster for engagement',
      color: 'warning'
    };
  }
  if (wpm < 130) {
    return {
      label: 'Good',
      description: 'Solid pacing, easy to follow',
      color: 'success'
    };
  }
  if (wpm < 160) {
    return {
      label: 'Optimal',
      description: 'Perfect pace for clarity and engagement',
      color: 'success'
    };
  }
  if (wpm < 180) {
    return {
      label: 'Fast',
      description: 'Consider slowing down slightly',
      color: 'warning'
    };
  }
  return {
    label: 'Very Fast',
    description: 'Try to slow down for better comprehension',
    color: 'error'
  };
}

/**
 * Get score rating
 * @param {number} score - Score from 0-100
 * @returns {Object} Rating info
 */
export function getScoreRating(score) {
  if (score < 40) {
    return { label: 'Needs Work', color: 'error' };
  }
  if (score < 60) {
    return { label: 'Developing', color: 'warning' };
  }
  if (score < 75) {
    return { label: 'Good', color: 'success' };
  }
  if (score < 90) {
    return { label: 'Excellent', color: 'success' };
  }
  return { label: 'Outstanding', color: 'success' };
}

/**
 * Calculate total filler word count
 * @param {Array} fillerWords - Array of filler word objects
 * @returns {number} Total count
 */
export function getTotalFillerCount(fillerWords) {
  return fillerWords.reduce((total, fw) => total + (fw.count || 0), 0);
}

/**
 * Generate unique ID
 * @returns {string} Unique identifier
 */
export function generateId() {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Check if recording is long enough to analyze
 * @param {number} duration - Recording duration in seconds
 * @returns {boolean} Whether recording meets minimum length
 */
export function isRecordingLongEnough(duration) {
  const MIN_DURATION = 5; // seconds
  return duration >= MIN_DURATION;
}

/**
 * Get minimum recording duration message
 * @returns {string} Warning message
 */
export function getMinDurationMessage() {
  return `Recording must be at least 5 seconds long. Current minimum: 5 seconds.`;
}
