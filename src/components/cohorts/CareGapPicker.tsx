import { X } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { CARE_GAP_MEASURES } from '@/config/patientData';

interface CareGapPickerProps {
  selected: string[];
  onChange: (selected: string[]) => void;
}

export default function CareGapPicker({ selected, onChange }: CareGapPickerProps) {
  const toggle = (code: string) => {
    onChange(
      selected.includes(code)
        ? selected.filter(s => s !== code)
        : [...selected, code]
    );
  };

  return (
    <div>
      {/* Selected pills */}
      {selected.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
          {selected.map(code => {
            const m = CARE_GAP_MEASURES.find(g => g.code === code);
            return (
              <span
                key={code}
                onClick={() => toggle(code)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                  padding: '2px 8px',
                  borderRadius: 10,
                  background: COLORS.blue,
                  color: '#fff',
                  fontSize: 10,
                  fontWeight: 600,
                  fontFamily: FONTS.body,
                  cursor: 'pointer',
                }}
              >
                {code} <X style={{ width: 10, height: 10 }} />
              </span>
            );
          })}
        </div>
      )}

      {/* All measures */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
        {CARE_GAP_MEASURES.map(({ code, label }) => {
          const isSelected = selected.includes(code);
          return (
            <span
              key={code}
              onClick={() => toggle(code)}
              title={label}
              style={{
                padding: '3px 8px',
                borderRadius: 10,
                border: `1px solid ${isSelected ? COLORS.blue : COLORS.border}`,
                background: isSelected ? `${COLORS.blue}15` : COLORS.white,
                color: isSelected ? COLORS.blue : COLORS.slate,
                fontSize: 10,
                fontWeight: 600,
                fontFamily: FONTS.body,
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {code}
            </span>
          );
        })}
      </div>
    </div>
  );
}
