import { COLORS, FONTS } from '@/config/tokens';

export function CMEditorContainer({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ background: '#fff', border: `1px solid ${COLORS.border}`, borderRadius: 12, padding: 16, marginBottom: 16 }}>
      <div style={{ marginBottom: subtitle ? 4 : 12, fontSize: 15, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
        {title}
      </div>
      {subtitle && (
        <div style={{ marginBottom: 12, fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body }}>
          {subtitle}
        </div>
      )}
      {children}
    </div>
  );
}

export function CMInlineNotice({
  tone = 'info',
  children,
}: {
  tone?: 'info' | 'success' | 'warning' | 'danger';
  children: React.ReactNode;
}) {
  const styles = {
    info: { bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af' },
    success: { bg: '#ecfdf5', border: '#a7f3d0', text: '#065f46' },
    warning: { bg: '#fffbeb', border: '#fde68a', text: '#92400e' },
    danger: { bg: '#fef2f2', border: '#fecaca', text: '#991b1b' },
  }[tone];
  return (
    <div style={{ marginBottom: 12, background: styles.bg, border: `1px solid ${styles.border}`, color: styles.text, borderRadius: 8, padding: '8px 10px', fontSize: 11, fontWeight: 600 }}>
      {children}
    </div>
  );
}

export function CMFormActions({
  onCancel,
  onSave,
  saveLabel,
  disabled,
  cancelLabel = 'Cancel',
  saveTestId,
}: {
  onCancel: () => void;
  onSave: () => void;
  saveLabel: string;
  disabled: boolean;
  cancelLabel?: string;
  saveTestId?: string;
}) {
  return (
    <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
      <button
        onClick={onCancel}
        style={{ padding: '8px 14px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: '#fff', color: COLORS.slate, fontWeight: 600, cursor: 'pointer' }}
      >
        {cancelLabel}
      </button>
      <button
        data-testid={saveTestId}
        onClick={onSave}
        disabled={disabled}
        style={{ padding: '8px 14px', borderRadius: 8, border: 'none', background: disabled ? '#94a3b8' : '#2563eb', color: '#fff', fontWeight: 700, cursor: disabled ? 'not-allowed' : 'pointer' }}
      >
        {saveLabel}
      </button>
    </div>
  );
}

export function CMEmptyTableRow({
  colSpan,
  message,
}: {
  colSpan: number;
  message: string;
}) {
  return (
    <tr>
      <td colSpan={colSpan} style={{ padding: 30, textAlign: 'center', color: COLORS.slateLight, fontSize: 13 }}>
        {message}
      </td>
    </tr>
  );
}

export function CMViewHeader({
  onBack,
  title,
  subtitle,
  badge,
}: {
  onBack: () => void;
  title: string;
  subtitle?: string;
  badge?: { label: string; bg: string; text: string };
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
      <button
        onClick={onBack}
        style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 8, border: `1px solid ${COLORS.border}`, background: '#fff', color: COLORS.navy, fontWeight: 600, cursor: 'pointer' }}
      >
        Back
      </button>
      <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>{title}</div>
      {badge && <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 14, background: badge.bg, color: badge.text }}>{badge.label}</span>}
      {subtitle && <div style={{ width: '100%', fontSize: 12, color: COLORS.slateLight }}>{subtitle}</div>}
    </div>
  );
}
