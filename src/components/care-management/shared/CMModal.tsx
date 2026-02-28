import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';

interface Props {
  title: string;
  onClose: () => void;
  width?: number;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export default function CMModal({ title, onClose, width = 560, children, footer }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(15,26,46,0.45)', backdropFilter: 'blur(2px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24,
      }}
    >
      <div ref={ref} style={{
        background: COLORS.white, borderRadius: 14, width, maxWidth: '95vw',
        maxHeight: '90vh', display: 'flex', flexDirection: 'column',
        boxShadow: '0 20px 60px rgba(15,26,46,0.25)',
      }}>
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 20px', borderBottom: `1px solid ${COLORS.border}`,
        }}>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
            {title}
          </h3>
          <button onClick={onClose} style={{
            border: 'none', background: '#F0F1F5', borderRadius: 6, padding: 5,
            cursor: 'pointer', display: 'flex', alignItems: 'center',
          }}>
            <X style={{ width: 14, height: 14, color: COLORS.slate }} />
          </button>
        </div>
        {/* Body */}
        <div style={{ flex: 1, overflow: 'auto', padding: '16px 20px' }}>
          {children}
        </div>
        {/* Footer */}
        {footer && (
          <div style={{
            padding: '12px 20px', borderTop: `1px solid ${COLORS.border}`,
            display: 'flex', justifyContent: 'flex-end', gap: 8,
          }}>
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Reusable button styles ── */
export const modalBtnPrimary: React.CSSProperties = {
  padding: '7px 18px', borderRadius: 8, border: 'none',
  background: '#0066FF', color: '#fff', fontSize: 12, fontWeight: 600,
  fontFamily: FONTS.body, cursor: 'pointer',
};

export const modalBtnSecondary: React.CSSProperties = {
  padding: '7px 18px', borderRadius: 8, border: `1px solid ${COLORS.border}`,
  background: COLORS.white, color: COLORS.slate, fontSize: 12, fontWeight: 600,
  fontFamily: FONTS.body, cursor: 'pointer',
};
