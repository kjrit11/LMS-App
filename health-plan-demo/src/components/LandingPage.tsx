import { ArrowRight } from 'lucide-react';
import { COLORS, FONTS, PERSONA_THEMES } from '@/config/tokens';
import { useAppConfig } from '@/config/AppConfigContext';

interface LandingPageProps {
  onSelectPersona: (personaId: string) => void;
}

export default function LandingPage({ onSelectPersona }: LandingPageProps) {
  const { personas: PERSONAS } = useAppConfig();

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: `linear-gradient(180deg, ${COLORS.navy} 0%, #334155 50%, ${COLORS.bg} 50%)`,
        fontFamily: FONTS.body,
        padding: '40px 20px',
      }}
    >
      {/* ── Title ── */}
      <div
        style={{
          textAlign: 'center',
          marginBottom: 48,
          animation: 'fadeSlideUp 0.6s ease both',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              background: 'rgba(255,255,255,0.1)',
              backdropFilter: 'blur(10px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '1px solid rgba(255,255,255,0.15)',
            }}
          >
            <span style={{ color: '#fff', fontSize: 18, fontWeight: 800, fontFamily: FONTS.head }}>
              CI
            </span>
          </div>
          <span style={{ fontSize: 24, fontWeight: 800, color: '#fff', fontFamily: FONTS.head }}>
            CareIntelligence
          </span>
        </div>
        <h1
          style={{
            fontSize: 40,
            fontWeight: 800,
            color: '#fff',
            fontFamily: FONTS.head,
            marginBottom: 12,
          }}
        >
          Payor Intelligence Demo
        </h1>
        <p
          style={{
            fontSize: 16,
            color: 'rgba(255,255,255,0.6)',
            maxWidth: 520,
            margin: '0 auto',
            lineHeight: 1.6,
          }}
        >
          Select a persona to explore tailored dashboards, quality programs, and analytics views
          designed for health plan leadership.
        </p>
      </div>

      {/* ── Persona Cards ── */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 16,
          maxWidth: 1200,
          width: '100%',
        }}
      >
        {PERSONAS.map((persona, i) => {
          const theme = PERSONA_THEMES[persona.id];
          return (
            <button
              key={persona.id}
              onClick={() => onSelectPersona(persona.id)}
              style={{
                background: COLORS.white,
                borderRadius: 16,
                padding: '28px 22px',
                border: `1px solid ${COLORS.border}`,
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                textAlign: 'center',
                transition: 'all 0.25s ease',
                position: 'relative',
                overflow: 'hidden',
                animation: `fadeSlideUp 0.5s ease ${200 + i * 100}ms both`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-6px)';
                e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.08)';
                e.currentTarget.style.borderColor = theme.accent;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.borderColor = COLORS.border;
              }}
            >
              {/* Accent bar */}
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 3,
                  background: theme.gradient,
                }}
              />

              {/* Icon */}
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 16,
                  background: theme.gradient,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16,
                  boxShadow: `0 8px 20px ${theme.accent}30`,
                }}
              >
                <persona.icon style={{ width: 26, height: 26, color: '#fff' }} />
              </div>

              {/* Title */}
              <h3
                style={{
                  fontSize: 15,
                  fontWeight: 700,
                  color: COLORS.navy,
                  fontFamily: FONTS.head,
                  marginBottom: 4,
                }}
              >
                {persona.title}
              </h3>

              {/* Name */}
              <p
                style={{
                  fontSize: 11,
                  fontWeight: 500,
                  color: theme.accent,
                  fontFamily: FONTS.body,
                  marginBottom: 10,
                }}
              >
                {persona.name}
              </p>

              {/* Description */}
              <p
                style={{
                  fontSize: 12,
                  color: COLORS.slateLight,
                  fontFamily: FONTS.body,
                  lineHeight: 1.5,
                  marginBottom: 18,
                }}
              >
                {persona.description}
              </p>

              {/* CTA */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  color: theme.accent,
                  fontSize: 12,
                  fontWeight: 600,
                  fontFamily: FONTS.body,
                  marginTop: 'auto',
                }}
              >
                Enter Dashboard <ArrowRight style={{ width: 14, height: 14 }} />
              </div>
            </button>
          );
        })}
      </div>

      {/* ── Footer ── */}
      <p
        style={{
          marginTop: 48,
          fontSize: 12,
          color: 'rgba(100,116,139,0.6)',
          fontFamily: FONTS.body,
          animation: 'fadeIn 1s ease 1s both',
        }}
      >
        CareIntelligence v3.2 • Payor Segment • Demo Environment
      </p>
    </div>
  );
}
