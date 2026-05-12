/**
 * App Context - Global state management
 */

import { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { generateId } from '../utils/audioUtils';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  // Current recording session
  const [currentSession, setCurrentSession] = useState(null);

  // Session history
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem('speaksmart_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  // Selected analysis mode
  const [selectedMode, setSelectedMode] = useState('impromptu');

  // Save history to localStorage when it changes
  useEffect(() => {
    try {
      localStorage.setItem('speaksmart_history', JSON.stringify(history));
    } catch (error) {
      console.error('Failed to save history to localStorage:', error);
    }
  }, [history]);

  // Add a new session to history
  const addSession = useCallback((session) => {
    const newSession = {
      ...session,
      id: session.id || generateId(),
      timestamp: session.timestamp || new Date().toISOString()
    };
    setHistory((prev) => [newSession, ...prev]);
    return newSession;
  }, []);

  // Update an existing session
  const updateSession = useCallback((sessionId, updates) => {
    setHistory((prev) =>
      prev.map((session) =>
        session.id === sessionId ? { ...session, ...updates } : session
      )
    );
  }, []);

  // Delete a session
  const deleteSession = useCallback((sessionId) => {
    setHistory((prev) => prev.filter((session) => session.id !== sessionId));
  }, []);

  // Clear all history
  const clearHistory = useCallback(() => {
    setHistory([]);
  }, []);

  // Set current session
  const setSession = useCallback((session) => {
    setCurrentSession(session);
  }, []);

  // Clear current session
  const clearSession = useCallback(() => {
    setCurrentSession(null);
  }, []);

  // Toast management
  const addToast = useCallback((message, type = 'info', duration = 5000) => {
    const id = generateId();
    setToasts((prev) => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
      }, duration);
    }

    return id;
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  // Get session by ID
  const getSessionById = useCallback((id) => {
    return history.find((session) => session.id === id) || currentSession;
  }, [history, currentSession]);

  // Get recent sessions
  const getRecentSessions = useCallback((limit = 5) => {
    return history.slice(0, limit);
  }, [history]);

  // Calculate average scores
  const getAverageScores = useCallback(() => {
    if (history.length === 0) {
      return { clarity: 0, confidence: 0, pace: 0 };
    }

    const total = history.reduce(
      (acc, session) => ({
        clarity: acc.clarity + (session.analysis?.clarity_score || 0),
        confidence: acc.confidence + (session.analysis?.confidence_score || 0),
        pace: acc.pace + (session.analysis?.pace_wpm || 0)
      }),
      { clarity: 0, confidence: 0, pace: 0 }
    );

    const count = history.length;
    return {
      clarity: Math.round(total.clarity / count),
      confidence: Math.round(total.confidence / count),
      pace: Math.round(total.pace / count)
    };
  }, [history]);

  const value = {
    // Current session
    currentSession,
    setSession,
    clearSession,

    // History
    history,
    addSession,
    updateSession,
    deleteSession,
    clearHistory,

    // Mode
    selectedMode,
    setSelectedMode,

    // Toasts
    toasts,
    addToast,
    removeToast,

    // Helpers
    getSessionById,
    getRecentSessions,
    getAverageScores
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}