import { useState, useEffect } from 'react';
import { Settings } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { MARKET_OPTIONS, MARKET_PROFILES } from '@/config/markets';
import { useAuth } from '@/context/AuthContext';
import UtilityHeader from '@/components/UtilityHeader';
import AppSelect from '@/components/shared/AppSelect';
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
  const selectedProfile = selected ? MARKET_PROFILES[selected as MarketId] : null;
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
        flexDirection: 'column',
        background: 'linear-gradient(160deg, #151744 0%, #1E293B 35%, #1E293B 65%, #1E293B 100%)',
        fontFamily: FONTS.body,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'radial-gradient(circle, rgba(4,92,140,0.06) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
          pointerEvents: 'none',
        }}
      />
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

      <div style={{ position: 'relative', zIndex: 1 }}>
        <UtilityHeader
          environmentLabel="Demo Environment"
          onSignOut={onSignOut}
          signOutTestId="market-signout-button"
        />
      </div>

      <div style={{ position: 'relative', zIndex: 1, flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '24px' }}>
        <div
          style={{
            width: '100%',
            maxWidth: 404,
            background: '#fff',
            borderRadius: 22,
            padding: '24px 28px 18px',
            boxShadow: '0 22px 56px rgba(0,0,0,0.3)',
            opacity: mounted ? 1 : 0,
            transform: mounted ? 'translateY(0)' : 'translateY(20px)',
            transition: 'all 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
          }}
        >
          <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <h1
              data-testid="welcome-message"
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: COLORS.navy,
                fontFamily: FONTS.head,
                lineHeight: 1.2,
                margin: 0,
                letterSpacing: '-0.1px',
              }}
            >
              {welcomeMessage}
            </h1>

            <h2
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: COLORS.navy,
                fontFamily: FONTS.head,
                lineHeight: 1.2,
                margin: 0,
                letterSpacing: '-0.2px',
              }}
            >
              Select Market
            </h2>

            <p style={{ fontSize: 13, color: COLORS.slateLight, margin: 0, lineHeight: 1.35 }}>
              Choose a market segment to explore dashboards and analytics
            </p>
            {selectedProfile && (
              <div style={{ marginTop: 2, fontSize: 11, color: COLORS.slate, lineHeight: 1.4 }}>
                <strong>{selectedProfile.segment}</strong> · Focus: {selectedProfile.themes.slice(0, 2).join(' · ')}
              </div>
            )}

            <div style={{ marginTop: 2 }}>
              <label
                style={{
                  display: 'block',
                  fontSize: 13,
                  fontWeight: 600,
                  color: COLORS.slate,
                  marginBottom: 5,
                }}
              >
                Market Segment
              </label>
              <div style={{ position: 'relative' }}>
                <AppSelect
                  dataTestId="market-select-dropdown"
                  ariaLabel="Market segment"
                  value={selected}
                  onChange={setSelected}
                  options={MARKET_OPTIONS.map((opt) => ({ value: opt.id, label: opt.label }))}
                  placeholder="Select a market..."
                  selectStyle={{
                    height: 40,
                    borderRadius: 11,
                    borderWidth: 1.5,
                    fontSize: 14,
                    fontWeight: 500,
                    background: '#f8fafc',
                    paddingLeft: 12,
                    paddingRight: 38,
                  }}
                />
              </div>
            </div>

            <button
              data-testid="market-continue-button"
              onClick={handleContinue}
              disabled={!selected}
              style={{
                width: '100%',
                height: 40,
                borderRadius: 11,
                border: 'none',
                background: !selected ? '#7b8fa0' : '#1E293B',
                color: '#fff',
                fontSize: 15,
                fontWeight: 600,
                fontFamily: FONTS.head,
                cursor: !selected ? 'not-allowed' : 'pointer',
                transition: 'all 0.2s',
                letterSpacing: '0.2px',
                marginTop: 2,
              }}
              onMouseEnter={(e) => {
                if (selected) e.currentTarget.style.background = '#0f172a';
              }}
              onMouseLeave={(e) => {
                if (selected) e.currentTarget.style.background = '#1E293B';
              }}
            >
              Continue
            </button>
          </section>

          <footer style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, paddingTop: 2 }}>
            {canOpenAdminPanel && onAdminPanel && (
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
                  fontSize: 12.5,
                  color: '#3b82f6',
                  fontFamily: FONTS.body,
                  fontWeight: 600,
                  padding: '4px 8px',
                  borderRadius: 6,
                  transition: 'background 0.15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(59,130,246,0.07)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <Settings size={14} />
                Admin Panel
              </button>
            )}

            <div style={{ textAlign: 'center', fontSize: 11, color: '#b8c4ce' }}>
              CareInMotion v3.2 · Demo Environment
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
