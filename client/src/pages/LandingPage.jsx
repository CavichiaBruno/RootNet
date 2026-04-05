import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

export default function LandingPage() {
  const navigate = useNavigate();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger animation on mount
    setTimeout(() => setIsVisible(true), 100);
  }, []);

  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        background: 'linear-gradient(135deg, #0a0e27 0%, #1a1f3a 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        overflow: 'hidden',
      }}
    >
      {/* Animated background circles */}
      <div
        style={{
          position: 'absolute',
          top: '-20%',
          right: '-20%',
          width: '400px',
          height: '400px',
          background: 'radial-gradient(circle, rgba(132, 59, 255, 0.1) 0%, transparent 70%)',
          borderRadius: '50%',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          bottom: '-10%',
          left: '-10%',
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, rgba(71, 191, 255, 0.08) 0%, transparent 70%)',
          borderRadius: '50%',
          pointerEvents: 'none',
        }}
      />

      {/* Content */}
      <div
        style={{
          position: 'relative',
          zIndex: 1,
          textAlign: 'center',
          maxWidth: '600px',
          animation: isVisible ? 'fadeIn 0.8s ease-out forwards' : 'none',
        }}
      >
        {/* Logo/Title */}
        <div
          style={{
            marginBottom: '2rem',
            animation: isVisible ? 'slideDown 0.8s ease-out forwards' : 'translateY(-30px)',
          }}
        >
          <h1
            style={{
              fontSize: 'clamp(3rem, 8vw, 5rem)',
              fontWeight: '900',
              color: '#ffffff',
              margin: '0 0 0.5rem 0',
              letterSpacing: '-0.02em',
              background: 'linear-gradient(135deg, #ffffff 0%, #47bfff 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            RootNet
          </h1>
          <p
            style={{
              fontSize: 'clamp(0.875rem, 2vw, 1.125rem)',
              color: '#a0aec0',
              margin: '0.5rem 0 0 0',
              fontWeight: '400',
              letterSpacing: '0.05em',
            }}
          >
            AI-Powered Ecosystem Restoration
          </p>
        </div>

        {/* Description */}
        <p
          style={{
            fontSize: 'clamp(1rem, 1.5vw, 1.125rem)',
            color: '#cbd5e1',
            lineHeight: '1.8',
            marginBottom: '3rem',
            maxWidth: '400px',
            margin: '0 auto 3rem auto',
            animation: isVisible ? 'slideUp 0.8s ease-out 0.2s forwards' : 'translateY(30px)',
            opacity: isVisible ? 1 : 0,
          }}
        >
          Restore ecosystems. Track impact. Unite communities.
        </p>

        {/* Access Button */}
        <button
          onClick={() => navigate('/map')}
          style={{
            padding: '1rem 2.5rem',
            fontSize: '1rem',
            fontWeight: '700',
            color: '#ffffff',
            background: 'linear-gradient(135deg, #863bff 0%, #47bfff 100%)',
            border: 'none',
            borderRadius: '12px',
            cursor: 'pointer',
            letterSpacing: '0.05em',
            textTransform: 'uppercase',
            transition: 'all 0.3s ease',
            boxShadow: '0 10px 30px rgba(132, 59, 255, 0.2)',
            animation: isVisible ? 'slideUp 0.8s ease-out 0.4s forwards' : 'translateY(30px)',
            opacity: isVisible ? 1 : 0,
          }}
          onMouseEnter={(e) => {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 15px 40px rgba(132, 59, 255, 0.35)';
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 10px 30px rgba(132, 59, 255, 0.2)';
          }}
        >
          Access
        </button>

        {/* Footer text */}
        <p
          style={{
            fontSize: '0.75rem',
            color: '#64748b',
            marginTop: '3rem',
            letterSpacing: '0.1em',
            animation: isVisible ? 'fadeIn 0.8s ease-out 0.6s forwards' : 'none',
            opacity: isVisible ? 1 : 0,
          }}
        >
          Built in 48 hours for climate restoration
        </p>
      </div>

      {/* CSS Animations */}
      <style>{`
        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
