import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { CONDITION_NAMES } from '@/config/patientData';

interface ConditionPickerProps {
  selected: string[];
  onChange: (selected: string[]) => void;
}

export default function ConditionPicker({ selected, onChange }: ConditionPickerProps) {
  const [search, setSearch] = useState('');

  const filtered = search
    ? CONDITION_NAMES.filter(c => c.toLowerCase().includes(search.toLowerCase()))
    : CONDITION_NAMES;

  const toggle = (name: string) => {
    onChange(
      selected.includes(name)
        ? selected.filter(s => s !== name)
        : [...selected, name]
    );
  };

  return (
    <div>
      {/* Search */}
      <div style={{ position: 'relative', marginBottom: 8 }}>
        <Search style={{ position: 'absolute', left: 8, top: 7, width: 13, height: 13, color: COLORS.slateLight }} />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search conditions..."
          style={{
            width: '100%',
            padding: '6px 8px 6px 26px',
            border: `1px solid ${COLORS.border}`,
            borderRadius: 6,
            fontSize: 11,
            fontFamily: FONTS.body,
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            style={{ position: 'absolute', right: 6, top: 6, background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
          >
            <X style={{ width: 12, height: 12, color: COLORS.slateLight }} />
          </button>
        )}
      </div>

      {/* Selected pills */}
      {selected.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
          {selected.map(name => (
            <span
              key={name}
              onClick={() => toggle(name)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 3,
                padding: '2px 8px',
                borderRadius: 10,
                background: COLORS.blue,
                color: '#fff',
                fontSize: 11,
                fontWeight: 600,
                fontFamily: FONTS.body,
                cursor: 'pointer',
              }}
            >
              {name} <X style={{ width: 10, height: 10 }} />
            </span>
          ))}
        </div>
      )}

      {/* Available pills */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, maxHeight: 140, overflowY: 'auto' }}>
        {filtered.map(name => {
          const isSelected = selected.includes(name);
          return (
            <span
              key={name}
              onClick={() => toggle(name)}
              style={{
                padding: '3px 8px',
                borderRadius: 10,
                border: `1px solid ${isSelected ? COLORS.blue : COLORS.border}`,
                background: isSelected ? `${COLORS.blue}15` : COLORS.white,
                color: isSelected ? COLORS.blue : COLORS.slate,
                fontSize: 11,
                fontWeight: 500,
                fontFamily: FONTS.body,
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {name}
            </span>
          );
        })}
      </div>
    </div>
  );
}
