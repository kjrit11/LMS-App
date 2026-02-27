import { Inbox } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';

interface Props {
  icon?: React.ComponentType<{ style?: React.CSSProperties }>;
  title?: string;
  message?: string;
}

export default function CMEmptyState({
  icon: Icon = Inbox,
  title = 'No results',
  message = 'No items match the current filters. Try adjusting your search or filter criteria.',
}: Props) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '48px 24px', textAlign: 'center',
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: 12,
        background: COLORS.bg, border: `1px solid ${COLORS.border}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginBottom: 16,
      }}>
        <Icon style={{ width: 24, height: 24, color: COLORS.slateLight }} />
      </div>
      <div style={{
        fontSize: 14, fontWeight: 700, color: COLORS.navy,
        fontFamily: FONTS.head, marginBottom: 6,
      }}>
        {title}
      </div>
      <div style={{
        fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body,
        maxWidth: 300, lineHeight: 1.5,
      }}>
        {message}
      </div>
    </div>
  );
}
