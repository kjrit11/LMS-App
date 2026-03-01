import { useState, useEffect, type FormEvent } from 'react';
import { Eye, EyeOff, Lock, Mail, AlertCircle, Shield, Settings } from 'lucide-react';
import { COLORS, FONTS, PERSONA_THEMES, DEFAULT_PERSONA_THEME } from '@/config/tokens';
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
          background: 'linear-gradient(160deg, #032d4a 0%, #043a5c 35%, #054a6e 65%, #043a5c 100%)',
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

          {/* Welcome */}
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
          <p style={{ fontSize: 14, color: COLORS.slateLight, marginBottom: 28 }}>
            Sign in to your CareIntelligence account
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
                    background: '#eef2f5',
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#043a5c')}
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
                    background: '#eef2f5',
                    boxSizing: 'border-box',
                  }}
                  onFocus={(e) => (e.target.style.borderColor = '#043a5c')}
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

            {/* Forgot password link */}
            <div style={{ textAlign: 'right', marginBottom: 16 }}>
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
                  background: '#fde0dc',
                  border: '1px solid #fcd0cc',
                  marginBottom: 16,
                  animation: shakeError ? 'shake 0.4s ease' : undefined,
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
                borderRadius: 10,
                border: 'none',
                background: isLoading || !email || !password
                  ? '#7b8fa0'
                  : '#043a5c',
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
                  e.currentTarget.style.background = '#054a6e';
              }}
              onMouseLeave={(e) => {
                if (!isLoading && email && password)
                  e.currentTarget.style.background = '#043a5c';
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
          <div style={{ marginTop: 28 }}>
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
                  const theme = PERSONA_THEMES[cred.personaId] || DEFAULT_PERSONA_THEME;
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
                      onMouseEnter={(e) => (e.currentTarget.style.background = '#eef2f5')}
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
          <div style={{ marginTop: 24, textAlign: 'center' }}>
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
                e.currentTarget.style.borderColor = '#045c8c';
                e.currentTarget.style.color = '#045c8c';
                e.currentTarget.style.background = '#d4e8f5';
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
          <div style={{ marginTop: 20, textAlign: 'center', fontSize: 11, color: '#b8c4ce' }}>
            © 2025 CareIntelligence Platform · v2.4.1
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
