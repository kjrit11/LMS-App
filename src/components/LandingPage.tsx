import { ArrowRight, Settings, ChevronDown } from 'lucide-react';
import { COLORS, FONTS, PERSONA_THEMES, DEFAULT_PERSONA_THEME } from '@/config/tokens';
import { useAppConfig } from '@/config/AppConfigContext';
import { MARKET_LABELS, MARKET_IDS } from '@/config/markets';
import type { MarketId } from '@/types';

interface LandingPageProps {
  onSelectPersona: (personaId: string) => void;
  onBack: () => void;
  onSwitchMarket: (id: MarketId) => void;
  onAdminLogin: () => void;
}

export default function LandingPage({ onSelectPersona, onBack, onSwitchMarket, onAdminLogin }: LandingPageProps) {
  const { personas: PERSONAS, selectedMarket } = useAppConfig();
  const marketLabel = selectedMarket ? MARKET_LABELS[selectedMarket] : '';

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: `linear-gradient(180deg, ${COLORS.navy} 0%, #232666 50%, ${COLORS.bg} 50%)`,
        fontFamily: FONTS.body,
        padding: '40px 20px',
        position: 'relative',
      }}
    >
      {/* ── Admin Link (top-right) ── */}
      <button
        onClick={onAdminLogin}
        style={{
          position: 'absolute',
          top: 24,
          right: 32,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '8px 16px',
          border: '1px solid rgba(255,255,255,0.25)',
          borderRadius: 8,
          background: 'rgba(255,255,255,0.1)',
          cursor: 'pointer',
          fontSize: 13,
          fontWeight: 600,
          color: 'rgba(255,255,255,0.7)',
          fontFamily: FONTS.body,
          transition: 'all 0.2s ease',
          zIndex: 10,
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.5)';
          e.currentTarget.style.color = '#fff';
          e.currentTarget.style.background = 'rgba(255,255,255,0.15)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)';
          e.currentTarget.style.color = 'rgba(255,255,255,0.7)';
          e.currentTarget.style.background = 'rgba(255,255,255,0.1)';
        }}
      >
        <Settings style={{ width: 14, height: 14 }} />
        Admin
      </button>

      {/* ── Title ── */}
      <div
        style={{
          textAlign: 'center',
          marginBottom: 48,
          animation: 'fadeSlideUp 0.6s ease both',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <img
            src="/careinmotion-logo.svg"
            alt="CareInMotion"
            style={{
              width: 48,
              height: 48,
              borderRadius: 14,
              flexShrink: 0,
            }}
          />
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

          {marketLabel || 'Intelligence'} Demo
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
          Select a persona to explore tailored dashboards, quality programs, and analytics views.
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
          const theme = PERSONA_THEMES[persona.id] || DEFAULT_PERSONA_THEME;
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
                  background: '#E8EAF6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16,
                  boxShadow: `0 8px 20px ${theme.accent}15`,
                }}
              >
                <persona.icon style={{ width: 26, height: 26, color: '#151744' }} />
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

      {/* ── Market Switcher & Admin ── */}
      <div
        style={{
          marginTop: 36,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          animation: 'fadeSlideUp 0.6s ease 0.8s both',
        }}
      >
        {/* Market dropdown */}
        <div style={{ position: 'relative' }}>
          <select
            value={selectedMarket || ''}
            onChange={(e) => {
              const val = e.target.value as MarketId;
              if (val && val !== selectedMarket) onSwitchMarket(val);
            }}
            style={{
              appearance: 'none',
              padding: '9px 34px 9px 14px',
              borderRadius: 8,
              border: '1px solid rgba(255,255,255,0.2)',
              background: 'rgba(255,255,255,0.08)',
              color: 'rgba(255,255,255,0.7)',
              fontSize: 12,
              fontWeight: 600,
              fontFamily: FONTS.body,
              cursor: 'pointer',
              outline: 'none',
              transition: 'all 0.15s',
              minWidth: 160,
            }}
            onFocus={(e) => {
              e.currentTarget.style.borderColor = 'rgba(4,92,140,0.5)';
              e.currentTarget.style.background = 'rgba(4,92,140,0.1)';
            }}
            onBlur={(e) => {
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
              e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
            }}
          >
            {MARKET_IDS.map((id) => (
              <option key={id} value={id} style={{ color: '#151744', background: '#fff' }}>
                {MARKET_LABELS[id]}
              </option>
            ))}
          </select>
          <ChevronDown
            style={{
              position: 'absolute',
              right: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              width: 14,
              height: 14,
              color: 'rgba(255,255,255,0.5)',
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* Admin button */}
        <button
          onClick={onAdminLogin}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            padding: '9px 16px',
            border: '1px solid rgba(255,255,255,0.2)',
            borderRadius: 8,
            background: 'rgba(255,255,255,0.08)',
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 600,
            color: 'rgba(255,255,255,0.5)',
            fontFamily: FONTS.body,
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = 'rgba(4,92,140,0.5)';
            e.currentTarget.style.color = '#2e3192';
            e.currentTarget.style.background = 'rgba(4,92,140,0.1)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)';
            e.currentTarget.style.color = 'rgba(255,255,255,0.5)';
            e.currentTarget.style.background = 'rgba(255,255,255,0.08)';
          }}
        >
          <Settings style={{ width: 12, height: 12 }} />
          Admin
        </button>
      </div>

      {/* ── Footer ── */}
      <p
        style={{
          marginTop: 24,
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
