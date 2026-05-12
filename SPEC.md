# SpeakSmart - AI Speech Coaching Application

## 1. Concept & Vision

SpeakSmart is a premium AI-powered speech coaching platform that transforms how people practice and improve their verbal communication. The app combines sleek, futuristic aesthetics with powerful real-time voice analysis powered by Gemini 3 Flash. Users experience a sophisticated "mission control" feel — like they have a personal speech coach available 24/7. The personality is confident, empowering, and data-driven.

## 2. Design Language

### Aesthetic Direction
**Reference:** Futuristic command center meets premium fintech app. Think Linear meets Spotify Wrapped — dark, glassy, with vibrant accent highlights that make data feel alive and important.

### Color Palette
```
--bg-primary: #0a0a0f        (Deep space black)
--bg-secondary: #12121a      (Card backgrounds)
--bg-tertiary: #1a1a25       (Elevated surfaces)
--glass-bg: rgba(255,255,255,0.03)
--glass-border: rgba(255,255,255,0.08)
--text-primary: #f0f0f5      (Bright white)
--text-secondary: #8b8b9e    (Muted gray)
--text-tertiary: #5a5a6e     (Dimmed)
--accent-primary: #6366f1    (Indigo 500)
--accent-secondary: #8b5cf6  (Violet 500)
--accent-glow: rgba(99,102,241,0.3)
--success: #22c55e           (Green)
--warning: #f59e0b           (Amber)
--error: #ef4444             (Red)
--gradient-hero: linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #d946ef 100%)
```

### Typography
- **Primary Font:** Inter (Google Fonts) — clean, modern, highly legible
- **Monospace:** JetBrains Mono — for scores, metrics, data displays
- **Fallbacks:** -apple-system, BlinkMacSystemFont, sans-serif

### Spatial System
- Base unit: 4px
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96
- Border radius: 8px (small), 12px (medium), 16px (large), 24px (xl), full (circular)
- Max content width: 1200px

### Motion Philosophy
- **Entrance:** Fade up + scale (opacity 0→1, translateY 20px→0, scale 0.95→1), 500ms ease-out
- **Stagger:** 80ms delay between items
- **Micro-interactions:** Scale 1.02 on hover, spring-back on click
- **Waveform:** Continuous smooth animation at 60fps
- **Score reveals:** Animated number counting from 0 to final value, 1.5s duration
- **Page transitions:** Crossfade with slight slide, 300ms

### Visual Assets
- **Icons:** Lucide React (consistent stroke width, modern look)
- **Decorative:** Gradient orbs, subtle grid patterns, glow effects
- **Illustrations:** None — data visualization IS the visual interest

## 3. Layout & Structure

### Global Layout
- Full viewport height, no scroll on main views
- Sticky header with navigation
- Content centered with max-width constraint
- Responsive: stacks vertically on mobile

### Page Structure

**Home Page:**
- Hero section with app title, tagline, mode selector
- Large central recorder component (the star of the show)
- Live waveform visualization above record button
- Timer display
- Mode-specific coaching prompt
- Recent analysis preview (last session stats)

**Results Page:**
- Score overview row (3 circular indicators: Clarity, Confidence, Pace)
- Transcript section with highlighted filler words
- Detailed metrics grid (WPM, filler word counts)
- Coaching tips card (prioritized list)
- Action buttons: Save, New Recording, View History

**History Page:**
- Session list with date grouping
- Each card shows: date, mode, duration, key scores
- Trend charts (line graphs for scores over time)
- Delete functionality with confirmation

### Responsive Strategy
- Mobile-first approach
- Breakpoints: 640px (sm), 768px (md), 1024px (lg)
- On mobile: single column, larger touch targets, bottom-fixed record button

## 4. Features & Interactions

### Recording Flow
1. User selects mode (Impromptu / Rehearsal / Interview)
2. User clicks record button → immediate start
3. Waveform animates in real-time during recording
4. Timer counts up (MM:SS format)
5. User clicks stop → audio blob created
6. Loading state with progress indicator
7. Analysis results populate with staggered animations
8. User can save or discard

### Mode Descriptions
- **Impromptu Mode:** Random topic prompt, tests natural speaking ability
- **Rehearsal Mode:** User practices with a specific speech/presentation topic
- **Interview Mode:** Simulated Q&A format, focus on structured responses

### Error Handling
- **No microphone permission:** Modal explaining how to enable, with retry button
- **API failure:** Toast notification, option to retry or use cached results
- **Empty recording:** Warning before submission, require minimum 5 seconds
- **Network offline:** Graceful degradation, queue for later analysis

### Empty States
- **No history:** Illustrated prompt to record first session
- **Loading:** Animated skeleton screens matching final layout

## 5. Component Inventory

### ModeSelector
- Three pill-shaped buttons in a row
- States: default (ghost), selected (filled with gradient)
- Hover: subtle glow effect
- Click: instant selection with scale animation

### Recorder
- Central circular button (80px diameter)
- States: idle (mic icon), recording (pulsing red ring + stop icon), processing (spinner)
- Surrounding ring animates during recording
- Start: press down effect
- Stop: satisfying click feedback

### Waveform
- Canvas-based visualization, 100% width
- Real-time frequency bars (32 bars)
- Color: gradient from accent-primary to accent-secondary
- Smoothing: 0.8 for fluid motion
- Idle state: flat line with subtle pulse

### CircularScore
- SVG-based circular progress ring
- Animated fill on mount
- Center number counts up from 0
- Color: gradient stroke
- Size variants: large (120px), medium (80px), small (60px)

### AnalysisCard
- Glass morphism card
- Header with icon and title
- Content area with flexible layout
- Hover: slight lift with shadow increase

### TranscriptView
- Scrollable text area
- Filler words highlighted with colored background + strikethrough
- Hover on filler word: tooltip with count
- Copy button in header

### HistoryCard
- Horizontal layout on desktop, vertical on mobile
- Shows: mode badge, date, duration, score summary
- Click: navigate to results
- Swipe to delete on mobile
- Hover: highlight border

### Toast
- Bottom-right position
- Auto-dismiss after 5s
- Types: success (green), error (red), info (blue)
- Slide in from right, fade out

## 6. Technical Approach

### Framework & Build
- React 18 with hooks
- Vite for fast builds
- CSS Modules for scoped styling (no Tailwind per requirements)
- React Router for navigation

### State Management
- React Context for global state (theme, current session)
- Custom hooks for business logic
- localStorage for persistence

### Audio Processing
- MediaRecorder API with audio/webm codec
- Web Audio API for real-time waveform visualization
- AudioContext with AnalyserNode
- Blob to base64 conversion for API submission

### Gemini API Integration
- Endpoint: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-preview:generateContent`
- Method: POST with API key as query param
- Request body: inlineData with base64 audio
- System prompt defines expected JSON structure
- responseMimeType: application/json

### Prompt Templates
Each mode has a specialized system prompt that instructs Gemini to analyze speech with mode-specific criteria and tips.

### Data Model
```javascript
Session {
  id: string (uuid)
  timestamp: ISO date string
  mode: 'impromptu' | 'rehearsal' | 'interview'
  duration: number (seconds)
  audioBase64: string
  analysis: {
    transcript: string
    pace_wpm: number
    clarity_score: number (0-100)
    confidence_score: number (0-100)
    filler_words: Array<{word: string, count: number}>
    top_tips: string[]
  }
}
```

### API Response Handling
- Parse JSON response from Gemini
- Validate required fields exist
- Transform/normalize data if needed
- Store in localStorage
- Handle parsing errors gracefully

### File Structure
```
src/
├── api/
│   └── gemini.js              # API client
├── assets/
│   └── (static files)
├── components/
│   ├── CircularScore.jsx
│   ├── HistoryCard.jsx
│   ├── ModeSelector.jsx
│   ├── Recorder.jsx
│   ├── Toast.jsx
│   ├── TranscriptView.jsx
│   └── Waveform.jsx
├── context/
│   └── AppContext.jsx
├── hooks/
│   ├── useAudioAnalyzer.js
│   ├── useHistory.js
│   ├── useRecorder.js
│   └── useToast.js
├── pages/
│   ├── Home.jsx
│   ├── Results.jsx
│   └── History.jsx
├── styles/
│   ├── variables.css
│   ├── global.css
│   └── (component CSS modules)
├── utils/
│   ├── prompts.js
│   └── audioUtils.js
├── App.jsx
└── main.jsx
```

## 7. Environment Configuration

```
VITE_GEMINI_API_KEY=your_api_key_here
```

API key must be provided by user in .env file.