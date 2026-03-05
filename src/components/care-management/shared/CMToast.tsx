import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import type { Toast } from '@/context/ToastContext';
import { FONTS } from '@/config/tokens';

const TOAST_STYLES: Record<Toast['type'], { bg: string; border: string; color: string; icon: typeof CheckCircle2 }> = {
  success: { bg: '#d0f0ed', border: '#6ee7b7', color: '#065f46', icon: CheckCircle2 },
  info:    { bg: '#EFF6FF', border: '#3B82F6', color: '#151744', icon: Info },
  warning: { bg: '#fdf0cc', border: '#f5d87a', color: '#92400e', icon: AlertTriangle },
  error:   { bg: '#fde0dc', border: '#fca5a5', color: '#991b1b', icon: XCircle },
};

export default function CMToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div data-testid="toast-container" style={{
      position: 'fixed', bottom: 24, right: 24, zIndex: 10000,
      display: 'flex', flexDirection: 'column', gap: 8, maxWidth: 360,
    }}>
      {toasts.map(toast => {
        const s = TOAST_STYLES[toast.type];
        const Icon = s.icon;
        return (
          <div
            data-testid={`toast-${toast.type}`}
            key={toast.id}
            style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 14px', borderRadius: 10,
              background: s.bg, border: `1px solid ${s.border}`,
              boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
              animation: 'slideInRight 0.25s ease-out',
            }}
          >
            <Icon style={{ width: 16, height: 16, color: s.color, flexShrink: 0 }} />
            <span style={{ fontSize: 12, fontWeight: 600, color: s.color, fontFamily: FONTS.body, flex: 1 }}>
              {toast.message}
            </span>
            <button
              onClick={() => removeToast(toast.id)}
              style={{
                border: 'none', background: 'transparent', cursor: 'pointer',
                padding: 2, display: 'flex', flexShrink: 0,
              }}
            >
              <X style={{ width: 12, height: 12, color: s.color, opacity: 0.6 }} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
