import { useState, useEffect, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, Mail, AlertCircle, Shield, Settings } from 'lucide-react';
import { COLORS, FONTS, PERSONA_THEMES } from '@/config/tokens';
import { useAppConfig } from '@/config/AppConfigContext';

/* ═══════════════════════════════════════════════════════════════
   CREDENTIALS MAP
   ═══════════════════════════════════════════════════════════════ */
interface Credential {
  email: string;
  password: string;
  personaId: string;
}

const CREDENTIALS: Credential[] = [
  { email: 'sarah.chen@careintelligence.com',      password: 'quality2025',   personaId: 'quality-director' },
  { email: 'marcus.rivera@careintelligence.com',    password: 'risk2025',      personaId: 'risk-director' },
  { email: 'patricia.okafor@careintelligence.com',  password: 'exec2025',      personaId: 'executive' },
  { email: 'james.whitfield@careintelligence.com',  password: 'finance2025',   personaId: 'cfo' },
  { email: 'priya.sharma@careintelligence.com',     password: 'analytics2025', personaId: 'analytics-director' },
  { email: 'diana.reyes@careintelligence.com',      password: 'care2025',      personaId: 'care-coordinator' },
];

/* ═══════════════════════════════════════════════════════════════
   LOGIN SCREEN COMPONENT
   ═══════════════════════════════════════════════════════════════ */
interface LoginScreenProps {
  onLogin: (personaId: string) => void;
  onAdminLogin: () => void;
}

export default function LoginScreen({ onLogin, onAdminLogin }: LoginScreenProps) {
  const { personas: PERSONAS } = useAppConfig();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [shakeError, setShakeError] = useState(false);
  const [showCredentials, setShowCredentials] = useState(false);

  useEffect(() => {
    setTimeout(() => setMounted(true), 50);
  }, []);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Simulate auth delay
    setTimeout(() => {
      const match = CREDENTIALS.find(
        (c) => c.email.toLowerCase() === email.toLowerCase().trim() && c.password === password
      );

      if (match) {
        const persona = PERSONAS.find((p) => p.id === match.personaId);
        if (persona) {
          onLogin(persona.id);
          return;
        }
      }

      setError('Invalid email or password. Please try again.');
      setShakeError(true);
      setTimeout(() => setShakeError(false), 500);
      setIsLoading(false);
    }, 800);
  };

  const quickLogin = (cred: Credential) => {
    setEmail(cred.email);
    setPassword(cred.password);
    setError('');
  };

  /* ── Keyframes ── */
  const keyframes = `
    @keyframes fadeSlideUp {
      from { opacity: 0; transform: translateY(24px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    @keyframes shake {
      0%, 100% { transform: translateX(0); }
      20%      { transform: translateX(-8px); }
      40%      { transform: translateX(8px); }
      60%      { transform: translateX(-4px); }
      80%      { transform: translateX(4px); }
    }
    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50%      { opacity: 0.6; }
    }
    @keyframes gradientShift {
      0%   { background-position: 0% 50%; }
      50%  { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }
  `;

  return (
    <>
      <style>{keyframes}</style>
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          background: '#f0f4f8',
          fontFamily: FONTS.body,
        }}
      >
        {/* ── Left Panel — Branding ── */}
        <div
          style={{
            flex: '0 0 45%',
            background: 'linear-gradient(160deg, #0e0f2e 0%, #151744 35%, #1c1f52 65%, #121438 100%)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '60px 48px',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Decorative grid dots */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: 'radial-gradient(circle, rgba(245,110,123,0.06) 1px, transparent 1px)',
              backgroundSize: '32px 32px',
              pointerEvents: 'none',
            }}
          />
          {/* Glow orb */}
          <div
            style={{
              position: 'absolute',
              top: '20%',
              right: '-10%',
              width: 400,
              height: 400,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(245,110,123,0.10) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '10%',
              left: '-5%',
              width: 300,
              height: 300,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(245,110,123,0.07) 0%, transparent 70%)',
              pointerEvents: 'none',
            }}
          />

          <div
            style={{
              position: 'relative',
              zIndex: 1,
              maxWidth: 420,
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(20px)',
              transition: 'all 0.8s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
          >
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 48 }}>
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 14,
                  background: '#707cf1',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid #ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <span style={{ color: '#fff', fontSize: 18, fontWeight: 800, fontFamily: FONTS.head }}>
                  CI
                </span>
              </div>
              <div>
                <div style={{ fontSize: 22, fontWeight: 800, color: '#fff', fontFamily: FONTS.head, letterSpacing: '-0.5px' }}>
                  CareIntelligence
                </div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.45)', fontFamily: FONTS.body, letterSpacing: '0.5px' }}>
                  Health Plan Intelligence Platform
                </div>
              </div>
            </div>

            {/* Tagline */}
            <h2
              style={{
                fontSize: 34,
                fontWeight: 800,
                color: '#fff',
                fontFamily: FONTS.head,
                lineHeight: 1.25,
                marginBottom: 16,
                letterSpacing: '-0.5px',
              }}
            >
              Data-Driven{' '}
              <span
                style={{
                  color: '#f56e7b',
                }}
              >
                Intelligence
              </span>
              <br />
              for Health Plans
            </h2>
            <p
              style={{
                fontSize: 15,
                color: 'rgba(255,255,255,0.55)',
                lineHeight: 1.7,
                marginBottom: 40,
              }}
            >
              Real-time quality metrics, risk adjustment analytics, and actionable
              insights — purpose-built for health plan leaders.
            </p>

            {/* Feature pills */}
            {[
              { icon: '★', text: 'Star Ratings & HEDIS Tracking' },
              { icon: '◉', text: 'Risk Adjustment & HCC Analytics' },
              { icon: '⬡', text: 'AI-Powered Predictive Insights' },
            ].map((f, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 12,
                  opacity: mounted ? 1 : 0,
                  transform: mounted ? 'translateX(0)' : 'translateX(-12px)',
                  transition: `all 0.6s cubic-bezier(0.16, 1, 0.3, 1) ${0.4 + i * 0.12}s`,
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    background: '#707cf1',
                    border: '1px solid #ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14,
                    color: '#ffffff',
                  }}
                >
                  {f.icon}
                </div>
                <span style={{ fontSize: 14, color: 'rgba(255,255,255,0.65)', fontWeight: 500 }}>
                  {f.text}
                </span>
              </div>
            ))}
          </div>

          {/* Bottom security badge */}
          <div
            style={{
              position: 'absolute',
              bottom: 32,
              left: 0,
              right: 0,
              display: 'flex',
              justifyContent: 'center',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 14px',
                borderRadius: 20,
                background: '#707cf1',
                border: '1px solid #ffffff',
              }}
            >
              <Shield style={{ width: 12, height: 12, color: 'rgba(255,255,255,0.35)' }} />
              <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', fontWeight: 500 }}>
                HIPAA Compliant • SOC 2 Type II • HITRUST Certified
              </span>
            </div>
          </div>
        </div>

        {/* ── Right Panel — Login Form ── */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            padding: '40px 48px',
            background: '#fff',
          }}
        >
          <div
            style={{
              width: '100%',
              maxWidth: 400,
              opacity: mounted ? 1 : 0,
              transform: mounted ? 'translateY(0)' : 'translateY(16px)',
              transition: 'all 0.7s cubic-bezier(0.16, 1, 0.3, 1) 0.15s',
            }}
          >
            <h3
              style={{
                fontSize: 24,
                fontWeight: 800,
                color: COLORS.navy,
                fontFamily: FONTS.head,
                marginBottom: 6,
              }}
            >
              Welcome back
            </h3>
            <p style={{ fontSize: 14, color: COLORS.slateLight, marginBottom: 32 }}>
              Sign in to your CareIntelligence account
            </p>

            <form onSubmit={handleSubmit}>
              {/* Email */}
              <div style={{ marginBottom: 18 }}>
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
                      color: '#94a3b8',
                      pointerEvents: 'none',
                    }}
                  />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(''); }}
                    placeholder="name@careintelligence.com"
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
                      background: '#fafbfc',
                      boxSizing: 'border-box',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#151744')}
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
                      color: '#94a3b8',
                      pointerEvents: 'none',
                    }}
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); setError(''); }}
                    placeholder="Enter your password"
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
                      background: '#fafbfc',
                      boxSizing: 'border-box',
                    }}
                    onFocus={(e) => (e.target.style.borderColor = '#151744')}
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
                      <EyeOff style={{ width: 16, height: 16, color: '#94a3b8' }} />
                    ) : (
                      <Eye style={{ width: 16, height: 16, color: '#94a3b8' }} />
                    )}
                  </button>
                </div>
              </div>

              {/* Forgot password link */}
              <div style={{ textAlign: 'right', marginBottom: 20 }}>
                <button
                  type="button"
                  style={{
                    background: 'none',
                    border: 'none',
                    fontSize: 13,
                    color: COLORS.slate,
                    fontWeight: 500,
                    cursor: 'pointer',
                    fontFamily: FONTS.body,
                    padding: 0,
                  }}
                >
                  Forgot password?
                </button>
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
                    background: '#fef2f2',
                    border: '1px solid #fecaca',
                    marginBottom: 18,
                    animation: shakeError ? 'shake 0.4s ease' : undefined,
                  }}
                >
                  <AlertCircle style={{ width: 16, height: 16, color: '#ef4444', flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: '#dc2626', fontWeight: 500 }}>{error}</span>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isLoading || !email || !password}
                style={{
                  width: '100%',
                  padding: '13px 0',
                  borderRadius: 10,
                  border: 'none',
                  background: isLoading || !email || !password
                    ? '#94a3b8'
                    : '#151744',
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
                    e.currentTarget.style.background = '#1c1f52';
                }}
                onMouseLeave={(e) => {
                  if (!isLoading && email && password)
                    e.currentTarget.style.background = '#151744';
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
                        animation: 'pulse 0.8s linear infinite',
                      }}
                    />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            {/* ── Demo Credentials Toggle ── */}
            <div style={{ marginTop: 32 }}>
              <button
                onClick={() => setShowCredentials(!showCredentials)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  width: '100%',
                  padding: '8px 0',
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 600,
                  color: COLORS.slateLight,
                  fontFamily: FONTS.body,
                  letterSpacing: '0.3px',
                  textTransform: 'uppercase',
                }}
              >
                <span
                  style={{
                    display: 'inline-block',
                    transition: 'transform 0.2s',
                    transform: showCredentials ? 'rotate(90deg)' : 'rotate(0deg)',
                    fontSize: 10,
                  }}
                >
                  ▶
                </span>
                Demo Credentials
              </button>

              {showCredentials && (
                <div
                  style={{
                    marginTop: 8,
                    borderRadius: 12,
                    border: `1px solid ${COLORS.border}`,
                    overflow: 'hidden',
                    animation: 'fadeSlideUp 0.3s ease',
                  }}
                >
                  {CREDENTIALS.map((cred, i) => {
                    const persona = PERSONAS.find((p) => p.id === cred.personaId)!;
                    const theme = PERSONA_THEMES[cred.personaId];
                    return (
                      <button
                        key={i}
                        onClick={() => quickLogin(cred)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 10,
                          width: '100%',
                          padding: '10px 14px',
                          border: 'none',
                          borderBottom: i < CREDENTIALS.length - 1 ? `1px solid ${COLORS.borderLight}` : 'none',
                          background: email === cred.email ? theme.accentLight + '40' : '#fff',
                          cursor: 'pointer',
                          transition: 'background 0.15s',
                          textAlign: 'left',
                          fontFamily: FONTS.body,
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = email === cred.email ? theme.accentLight + '40' : '#fff')}
                      >
                        <div
                          style={{
                            width: 30,
                            height: 30,
                            borderRadius: 8,
                            background: theme.gradient,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <persona.icon style={{ width: 14, height: 14, color: '#fff' }} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: 13,
                              fontWeight: 600,
                              color: COLORS.navy,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {persona.name}
                            <span style={{ fontWeight: 400, color: COLORS.slateLight, marginLeft: 6 }}>
                              — {persona.title}
                            </span>
                          </div>
                          <div
                            style={{
                              fontSize: 11,
                              color: COLORS.slateLight,
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                            }}
                          >
                            {cred.email} / {cred.password}
                          </div>
                        </div>
                        <span style={{ fontSize: 11, color: COLORS.slate, fontWeight: 600, flexShrink: 0 }}>
                          Use →
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Admin Login Link */}
            <div style={{ marginTop: 32, textAlign: 'center' }}>
              <button
                onClick={onAdminLogin}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '8px 16px',
                  border: `1px solid ${COLORS.border}`,
                  borderRadius: 8,
                  background: COLORS.white,
                  cursor: 'pointer',
                  fontSize: 12,
                  fontWeight: 600,
                  color: COLORS.slateLight,
                  fontFamily: FONTS.body,
                  transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#f56e7b';
                  e.currentTarget.style.color = '#f56e7b';
                  e.currentTarget.style.background = '#fef2f3';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = COLORS.border;
                  e.currentTarget.style.color = COLORS.slateLight;
                  e.currentTarget.style.background = COLORS.white;
                }}
              >
                <Settings style={{ width: 12, height: 12 }} />
                Admin Login
              </button>
            </div>

            {/* Footer */}
            <div
              style={{
                marginTop: 20,
                textAlign: 'center',
                fontSize: 12,
                color: '#cbd5e1',
              }}
            >
              © 2025 CareIntelligence Platform · v2.4.1
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
