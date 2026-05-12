/**
 * useHistory - Custom hook for session history management
 * Wraps context methods for convenience
 */

import { useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { generateId } from '../utils/audioUtils';

export function useHistory() {
  const {
    history,
    addSession,
    updateSession,
    deleteSession,
    clearHistory,
    getSessionById,
    getRecentSessions,
    getAverageScores
  } = useApp();

  /**
   * Create a new session from analysis results
   * @param {Object} params - Session parameters
   * @returns {Object} Created session
   */
  const createSession = useCallback(({
    analysis,
    mode,
    duration,
    audioBase64
  }) => {
    const session = {
      id: generateId(),
      timestamp: new Date().toISOString(),
      mode,
      duration,
      audioBase64,
      analysis
    };

    return addSession(session);
  }, [addSession]);

  /**
   * Format session for display
   * @param {Object} session - Session object
   * @returns {Object} Formatted session
   */
  const formatSession = useCallback((session) => {
    if (!session) return null;

    const date = new Date(session.timestamp);
    const formattedDate = date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
    const formattedTime = date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });

    const minutes = Math.floor(session.duration / 60);
    const seconds = session.duration % 60;
    const formattedDuration = `${minutes}:${seconds.toString().padStart(2, '0')}`;

    return {
      ...session,
      formattedDate,
      formattedTime,
      formattedDuration
    };
  }, []);

  /**
   * Get sessions grouped by date
   * @returns {Object} Sessions grouped by date string
   */
  const getSessionsByDate = useCallback(() => {
    const groups = {};

    history.forEach((session) => {
      const date = new Date(session.timestamp);
      const dateKey = date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric'
      });

      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(formatSession(session));
    });

    return groups;
  }, [history, formatSession]);

  /**
   * Calculate trend data for charts
   * @param {string} metric - Metric to track (clarity, confidence, pace)
   * @param {number} limit - Number of recent sessions to include
   * @returns {Array} Data points for trend chart
   */
  const getTrendData = useCallback((metric, limit = 10) => {
    const recentSessions = history.slice(0, limit).reverse();

    return recentSessions.map((session, index) => {
      let value = 0;
      switch (metric) {
        case 'clarity':
          value = session.analysis?.clarity_score || 0;
          break;
        case 'confidence':
          value = session.analysis?.confidence_score || 0;
          break;
        case 'pace':
          value = session.analysis?.pace_wpm || 0;
          break;
        default:
          value = 0;
      }

      return {
        x: index,
        y: value,
        date: new Date(session.timestamp).toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric'
        })
      };
    });
  }, [history]);

  return {
    history,
    createSession,
    formatSession,
    getSessionById,
    getRecentSessions,
    getAverageScores,
    getSessionsByDate,
    getTrendData,
    deleteSession,
    clearHistory
  };
}