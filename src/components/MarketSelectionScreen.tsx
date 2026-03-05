import { useState, useEffect } from 'react';
import { ChevronDown, Settings, LogOut } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { MARKET_OPTIONS } from '@/config/markets';
import { useAuth } from '@/context/AuthContext';
import type { MarketId } from '@/types';

interface MarketSelectionScreenProps {
  onSelectMarket: (id: MarketId) => void;
  onAdminPanel?: () => void;
  onSignOut: () => void;
}

export default function MarketSelectionScreen({ onSelectMarket, onAdminPanel, onSignOut }: MarketSelectionScreenProps) {
  const { user } = useAuth();
  const firstName = user?.firstName?.trim() || user?.displayName?.trim().split(/\s+/)[0] || '';
  const welcomeMessage = firstName ? `Welcome, ${firstName}` : 'Welcome';
  const canOpenAdminPanel = user?.role === 'admin' || user?.role === 'demo_user';
  const [selected, setSelected] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTimeout(() => setMounted(true), 50);
  }, []);

  const handleContinue = () => {
    if (!selected) return;
    onSelectMarket(selected as MarketId);
  };

  return (
    <div
      data-testid="market-selection-screen"
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(160deg, #151744 0%, #1E293B 35%, #1E293B 65%, #1E293B 100%)',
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

      {/* ── Centered Card ── */}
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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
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
          <button
            data-testid="market-signout-button"
            onClick={onSignOut}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              color: COLORS.slateLight,
              fontFamily: FONTS.body,
              fontWeight: 600,
              padding: '6px 8px',
              borderRadius: 6,
              transition: 'background 0.15s, color 0.15s',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = '#f1f5f9';
              e.currentTarget.style.color = COLORS.slate;
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = COLORS.slateLight;
            }}
          >
            <LogOut size={13} />
            Sign Out
          </button>
        </div>

        {/* Welcome */}
        <h1
          data-testid="welcome-message"
          style={{
            fontSize: 22,
            fontWeight: 600,
            color: COLORS.navy,
            fontFamily: FONTS.head,
            lineHeight: 1.25,
            marginBottom: 10,
            letterSpacing: '-0.2px',
          }}
        >
          {welcomeMessage}
        </h1>

        {/* Title */}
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
          Select Your <span style={{ color: '#2563EB' }}>Market</span>
        </h2>

        <p style={{ fontSize: 13, color: COLORS.slateLight, marginBottom: 28, lineHeight: 1.5 }}>
          Choose a market segment to explore tailored dashboards and analytics
        </p>

        {/* Dropdown */}
        <div style={{ marginBottom: 24 }}>
          <label
            style={{
              display: 'block',
              fontSize: 13,
              fontWeight: 600,
              color: COLORS.slate,
              marginBottom: 6,
            }}
          >
            Market Segment
          </label>
          <div style={{ position: 'relative' }}>
            <select
              data-testid="market-select-dropdown"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              style={{
                width: '100%',
                padding: '13px 44px 13px 16px',
                borderRadius: 10,
                border: `1.5px solid ${COLORS.border}`,
                fontSize: 14,
                fontFamily: FONTS.body,
                fontWeight: 500,
                color: selected ? COLORS.navy : '#7b8fa0',
                outline: 'none',
                transition: 'border-color 0.2s',
                background: '#eef2f5',
                boxSizing: 'border-box',
                appearance: 'none',
                cursor: 'pointer',
              }}
              onFocus={(e) => (e.target.style.borderColor = '#1E293B')}
              onBlur={(e) => (e.target.style.borderColor = COLORS.border)}
            >
              <option value="" disabled>
                Select a market...
              </option>
              {MARKET_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown
              style={{
                position: 'absolute',
                right: 14,
                top: '50%',
                transform: 'translateY(-50%)',
                width: 18,
                height: 18,
                color: '#7b8fa0',
                pointerEvents: 'none',
              }}
            />
          </div>
        </div>

        {/* Continue button */}
        <button
          data-testid="market-continue-button"
          onClick={handleContinue}
          disabled={!selected}
          style={{
            width: '100%',
            padding: '13px 0',
            borderRadius: 10,
            border: 'none',
            background: !selected ? '#7b8fa0' : '#1E293B',
            color: '#fff',
            fontSize: 15,
            fontWeight: 700,
            fontFamily: FONTS.head,
            cursor: !selected ? 'not-allowed' : 'pointer',
            transition: 'all 0.2s',
            letterSpacing: '0.3px',
          }}
          onMouseEnter={(e) => {
            if (selected) e.currentTarget.style.background = '#1E293B';
          }}
          onMouseLeave={(e) => {
            if (selected) e.currentTarget.style.background = '#1E293B';
          }}
        >
          Continue
        </button>

        {/* Admin link — only for admin role */}
        {canOpenAdminPanel && onAdminPanel && (
          <div style={{ marginTop: 16, textAlign: 'center' }}>
            <button
              data-testid="admin-panel-button"
              onClick={onAdminPanel}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 13,
                color: '#3b82f6',
                fontFamily: FONTS.body,
                fontWeight: 500,
                padding: '6px 10px',
                borderRadius: 6,
                transition: 'background 0.15s',
              }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(59,130,246,0.07)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <Settings size={14} />
              Admin Panel
            </button>
          </div>
        )}

        {/* Footer */}
        <div style={{ marginTop: 16, textAlign: 'center', fontSize: 11, color: '#b8c4ce' }}>
          CareIntelligence v3.2 · Demo Environment
        </div>
      </div>
    </div>
  );
}
