import { useState, useEffect, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, Mail, AlertCircle, Shield } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';

/* ═══════════════════════════════════════════════════════════════
   DEMO ENVIRONMENT LOGIN
   Gates the entire app behind a shared demo credential.
   ═══════════════════════════════════════════════════════════════ */

const DEMO_EMAIL = 'demo@careintelligence.com';
const DEMO_PASSWORD = 'demo2424';

interface DemoLoginScreenProps {
  onAuthenticated: () => void;
}

export default function DemoLoginScreen({ onAuthenticated }: DemoLoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [shakeError, setShakeError] = useState(false);

  useEffect(() => {
    setTimeout(() => setMounted(true), 50);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      if (
        email.toLowerCase().trim() === DEMO_EMAIL &&
        password === DEMO_PASSWORD
      ) {
        onAuthenticated();
        return;
      }

      setError('Invalid credentials. Please try again.');
      setShakeError(true);
      setTimeout(() => setShakeError(false), 500);
      setIsLoading(false);
    }, 600);
  };

  const keyframes = `
    @keyframes demoFadeUp {
      from { opacity: 0; transform: translateY(24px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes demoShake {
      0%, 100% { transform: translateX(0); }
      20%      { transform: translateX(-8px); }
      40%      { transform: translateX(8px); }
      60%      { transform: translateX(-4px); }
      80%      { transform: translateX(4px); }
    }
    @keyframes demoPulse {
      0%, 100% { opacity: 1; }
      50%      { opacity: 0.6; }
    }
  `;

  return (
    <>
      <style>{keyframes}</style>
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'linear-gradient(160deg, #151744 0%, #1e2060 35%, #232666 65%, #1e2060 100%)',
          fontFamily: FONTS.body,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Decorative grid dots */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'radial-gradient(circle, rgba(4,92,140,0.06) 1px, transparent 1px)',
            backgroundSize: '32px 32px',
            pointerEvents: 'none',
          }}
        />
        {/* Glow orbs */}
        <div
          style={{
            position: 'absolute',
            top: '15%',
            right: '10%',
            width: 500,
            height: 500,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(4,92,140,0.08) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '10%',
            left: '5%',
            width: 400,
            height: 400,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(4,92,140,0.06) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        {/* ── Centered Login Card ── */}
        <div
          style={{
            position: 'relative',
            zIndex: 1,
            width: '100%',
            maxWidth: 420,
            margin: '0 24px',
            background: '#fff',
            borderRadius: 20,
            padding: '44px 40px 36px',
            boxShadow: '0 24px 64px rgba(0,0,0,0.35)',
            opacity: mounted ? 1 : 0,
            transform: mounted ? 'translateY(0)' : 'translateY(20px)',
            transition: 'all 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
          }}
        >
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 32 }}>
            <img
              src="/careinmotion-logo.svg"
              alt="CareInMotion"
              style={{ width: 44, height: 44, borderRadius: 12, flexShrink: 0 }}
            />
            <div>
              <div style={{ fontSize: 20, fontWeight: 800, color: COLORS.navy, fontFamily: FONTS.head, letterSpacing: '-0.5px' }}>
                CareIntelligence
              </div>
              <div style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body, letterSpacing: '0.3px' }}>
                Healthcare Organization Intelligence Platform
              </div>
            </div>
          </div>

          {/* Tagline */}
          <h2
            style={{
              fontSize: 26,
              fontWeight: 800,
              color: COLORS.navy,
              fontFamily: FONTS.head,
              lineHeight: 1.3,
              marginBottom: 8,
              letterSpacing: '-0.3px',
            }}
          >
            Data-Driven{' '}
            <span style={{ color: '#2e3192' }}>Intelligence</span>
            <br />
            for Healthcare Organizations
          </h2>

          <p style={{ fontSize: 13, color: COLORS.slateLight, marginBottom: 28, lineHeight: 1.5 }}>
            Sign in to access the demo environment
          </p>

          <form onSubmit={handleSubmit}>
            {/* Email */}
            <div style={{ marginBottom: 16 }}>
              <label
                style={{
                  display: 'block',
                  fontSize: 13,
                  fontWeight: 600,
                  color: COLORS.slate,
                  marginBottom: 6,
                }}
              >
                Email
              </label>
              <div style={{ position: 'relative' }}>
                <Mail
                  style={{
                    position: 'absolute',
                    left: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 16,
                    height: 16,
                    color: '#7b8fa0',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); setError(''); }}
                  placeholder="demo@careintelligence.com"
                  autoComplete="email"
                  style={{
                    width: '100%',
                    padding: '12px 14px 12px 42px',
                    borderRadius: 10,
                    border: `1.5px solid ${error ? '#fca5a5' : COLORS.border}`,
                    fontSize: 14,
                    fontFamily: FONTS.body,
                    outline: 'none',
                    transition: 'border-color 0.2s',
                    background: '#eef2f5',
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#1e2060')}
                  onBlur={(e) => (e.target.style.borderColor = error ? '#fca5a5' : COLORS.border)}
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom: 8 }}>
              <label
                style={{
                  display: 'block',
                  fontSize: 13,
                  fontWeight: 600,
                  color: COLORS.slate,
                  marginBottom: 6,
                }}
              >
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <Lock
                  style={{
                    position: 'absolute',
                    left: 14,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    width: 16,
                    height: 16,
                    color: '#7b8fa0',
                    pointerEvents: 'none',
                  }}
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(''); }}
                  placeholder="Enter demo password"
                  autoComplete="current-password"
                  style={{
                    width: '100%',
                    padding: '12px 44px 12px 42px',
                    borderRadius: 10,
                    border: `1.5px solid ${error ? '#fca5a5' : COLORS.border}`,
                    fontSize: 14,
                    fontFamily: FONTS.body,
                    outline: 'none',
                    transition: 'border-color 0.2s',
                    background: '#eef2f5',
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#1e2060')}
                  onBlur={(e) => (e.target.style.borderColor = error ? '#fca5a5' : COLORS.border)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 4,
                    display: 'flex',
                  }}
                >
                  {showPassword ? (
                    <EyeOff style={{ width: 16, height: 16, color: '#7b8fa0' }} />
                  ) : (
                    <Eye style={{ width: 16, height: 16, color: '#7b8fa0' }} />
                  )}
                </button>
              </div>
            </div>

            {/* Error */}
            {error && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: '#fde0dc',
                  border: '1px solid #fcd0cc',
                  marginTop: 16,
                  marginBottom: 4,
                  animation: shakeError ? 'demoShake 0.4s ease' : undefined,
                }}
              >
                <AlertCircle style={{ width: 16, height: 16, color: '#e85d4a', flexShrink: 0 }} />
                <span style={{ fontSize: 13, color: '#e85d4a', fontWeight: 500 }}>{error}</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading || !email || !password}
              style={{
                width: '100%',
                padding: '13px 0',
                marginTop: 20,
                borderRadius: 10,
                border: 'none',
                background: isLoading || !email || !password ? '#7b8fa0' : '#1e2060',
                color: '#fff',
                fontSize: 15,
                fontWeight: 700,
                fontFamily: FONTS.head,
                cursor: isLoading || !email || !password ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                letterSpacing: '0.3px',
              }}
              onMouseEnter={(e) => {
                if (!isLoading && email && password)
                  e.currentTarget.style.background = '#232666';
              }}
              onMouseLeave={(e) => {
                if (!isLoading && email && password)
                  e.currentTarget.style.background = '#1e2060';
              }}
            >
              {isLoading ? (
                <>
                  <div
                    style={{
                      width: 16,
                      height: 16,
                      border: '2px solid rgba(255,255,255,0.3)',
                      borderTopColor: '#fff',
                      borderRadius: '50%',
                      animation: 'demoPulse 0.8s linear infinite',
                    }}
                  />
                  Signing in...
                </>
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Quick Fill */}
          <div style={{ marginTop: 20, textAlign: 'center' }}>
            <button
              type="button"
              onClick={() => { setEmail(DEMO_EMAIL); setPassword(DEMO_PASSWORD); setError(''); }}
              style={{
                padding: '8px 16px',
                border: `1px solid ${COLORS.border}`,
                borderRadius: 8,
                background: '#F0F1F5',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 600,
                color: COLORS.slateLight,
                fontFamily: FONTS.body,
              }}
            >
              Quick Fill Demo Credentials
            </button>
          </div>

          {/* Footer */}
          <div style={{ marginTop: 20, textAlign: 'center', fontSize: 11, color: '#b8c4ce' }}>
            © 2025 CareIntelligence Platform · Demo Environment
          </div>
        </div>

        {/* Security badge */}
        <div
          style={{
            position: 'absolute',
            bottom: 28,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            zIndex: 1,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              borderRadius: 20,
              background: 'rgba(31,41,55,0.6)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
          >
            <Shield style={{ width: 12, height: 12, color: 'rgba(255,255,255,0.35)' }} />
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', fontWeight: 500 }}>
              HIPAA Compliant • SOC 2 Type II • HITRUST Certified
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
