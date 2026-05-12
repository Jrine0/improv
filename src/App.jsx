/**
 * SpeakSmart - AI-Powered Speech Coaching App
 * Main App component with routing
 */

import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home, Mic, BarChart3, History } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { ToastContainer } from './components/Toast';
import { Home as HomePage } from './pages/Home';
import { Results } from './pages/Results';
import { History as HistoryPage } from './pages/History';
import './styles/global.css';
import './App.css';

function Navigation() {
  const location = useLocation();
  const { removeToast, toasts } = useApp();

  const isHome = location.pathname === '/';

  return (
    <>
      <header className="app-header">
        <nav className="app-nav container">
          <Link to="/" className="app-logo">
            <svg width="32" height="32" viewBox="0 0 100 100" className="app-logo__icon">
              <defs>
                <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="50%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#d946ef" />
                </linearGradient>
              </defs>
              <rect width="100" height="100" rx="20" fill="#12121a" />
              <path
                d="M30 60 L30 40 Q30 30 40 30 L60 30 Q70 30 70 40 L70 55 Q70 60 65 62 L55 68 L55 75 L45 75 L45 68 L50 66 Q45 65 45 60 L45 40 Q45 35 50 35 L50 60"
                stroke="url(#logoGrad)"
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
              />
              <circle cx="65" cy="60" r="4" fill="url(#logoGrad)" />
            </svg>
            <span className="app-logo__text">SpeakSmart</span>
          </Link>

          <div className="app-nav__links">
            <Link
              to="/"
              className={`app-nav__link ${isHome ? 'app-nav__link--active' : ''}`}
            >
              <Mic size={18} />
              <span>Practice</span>
            </Link>
            <Link
              to="/history"
              className={`app-nav__link ${location.pathname === '/history' ? 'app-nav__link--active' : ''}`}
            >
              <History size={18} />
              <span>History</span>
            </Link>
          </div>
        </nav>
      </header>

      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/results/:id" element={<Results />} />
          <Route path="/history" element={<HistoryPage />} />
        </Routes>
      </main>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <div className="app noise-overlay grid-pattern">
          <Navigation />
        </div>
      </AppProvider>
    </BrowserRouter>
  );
}

export default App;