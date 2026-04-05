import { Component } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import LenisScroll from './components/LenisScroll';
import LandingPage from './pages/LandingPage.jsx';
import MapPage from './pages/MapPage.jsx';
import SubmitPage from './pages/SubmitPage.jsx';
import ReportPage from './pages/ReportPage.jsx';
import ImpactStoriesPage from './pages/ImpactStoriesPage.jsx';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('RootNet crashed:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', backgroundColor: '#0d1117', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem', fontFamily: 'system-ui, sans-serif' }}>
          <div style={{ maxWidth: '480px', width: '100%', backgroundColor: '#161b22', border: '1px solid #30363d', borderRadius: '16px', padding: '2rem' }}>
            <div style={{ width: '48px', height: '48px', backgroundColor: 'rgba(239,68,68,0.12)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '1.25rem' }}>
              <svg width="24" height="24" fill="none" stroke="#ef4444" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" /></svg>
            </div>
            <h1 style={{ color: '#f0f6fc', fontSize: '1.125rem', fontWeight: '700', marginBottom: '0.5rem' }}>Something went wrong</h1>
            <p style={{ color: '#8b949e', fontSize: '0.875rem', marginBottom: '1.5rem', lineHeight: '1.5' }}>
              {this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                onClick={() => { this.setState({ hasError: false, error: null }); window.location.href = '/map'; }}
                style={{ backgroundColor: '#22c55e', color: '#fff', border: 'none', borderRadius: '8px', padding: '0.625rem 1.25rem', fontSize: '0.875rem', fontWeight: '600', cursor: 'pointer' }}
              >
                Back to map
              </button>
              <button
                onClick={() => window.location.reload()}
                style={{ backgroundColor: '#21262d', color: '#c9d1d9', border: '1px solid #30363d', borderRadius: '8px', padding: '0.625rem 1.25rem', fontSize: '0.875rem', fontWeight: '600', cursor: 'pointer' }}
              >
                Reload page
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ThemeProvider>
      <LenisScroll>
        <BrowserRouter>
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/submit" element={<SubmitPage />} />
              <Route path="/report/:id" element={<ReportPage />} />
              <Route path="/impact" element={<ImpactStoriesPage />} />
            </Routes>
          </ErrorBoundary>
        </BrowserRouter>
      </LenisScroll>
    </ThemeProvider>
  );
}
