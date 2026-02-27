import { COLORS, FONTS } from '@/config/tokens';

const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 11, fontWeight: 700, color: COLORS.slate,
  marginBottom: 4, fontFamily: FONTS.body, textTransform: 'uppercase',
  letterSpacing: '0.3px',
};

const inputBase: React.CSSProperties = {
  width: '100%', padding: '7px 10px', borderRadius: 8,
  border: `1px solid ${COLORS.border}`, fontSize: 12, fontFamily: FONTS.body,
  color: COLORS.navy, outline: 'none', boxSizing: 'border-box',
  background: COLORS.white,
};

export function CMTextInput({ label, value, onChange, placeholder }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string;
}) {
  return (
    <label style={{ display: 'block', marginBottom: 12 }}>
      <span style={labelStyle}>{label}</span>
      <input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} style={inputBase} />
    </label>
  );
}

export function CMTextarea({ label, value, onChange, placeholder, rows = 3 }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number;
}) {
  return (
    <label style={{ display: 'block', marginBottom: 12 }}>
      <span style={labelStyle}>{label}</span>
      <textarea value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows}
        style={{ ...inputBase, resize: 'vertical' }} />
    </label>
  );
}

export function CMSelect({ label, value, onChange, options }: {
  label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[];
}) {
  return (
    <label style={{ display: 'block', marginBottom: 12 }}>
      <span style={labelStyle}>{label}</span>
      <select value={value} onChange={e => onChange(e.target.value)} style={{ ...inputBase, cursor: 'pointer' }}>
        <option value="">Select...</option>
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

export function CMCheckbox({ label, checked, onChange }: {
  label: string; checked: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, cursor: 'pointer' }}>
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
      <span style={{ fontSize: 12, color: COLORS.navy, fontFamily: FONTS.body }}>{label}</span>
    </label>
  );
}

export function CMRadioGroup({ label, value, onChange, options }: {
  label: string; value: number | string; onChange: (v: string) => void;
  options: { value: string | number; label: string }[];
}) {
  return (
    <div style={{ marginBottom: 12 }}>
      <span style={labelStyle}>{label}</span>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 4 }}>
        {options.map(o => (
          <label key={o.value} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
            <input type="radio" name={label} value={o.value} checked={String(value) === String(o.value)}
              onChange={() => onChange(String(o.value))} />
            <span style={{ fontSize: 12, color: COLORS.navy, fontFamily: FONTS.body }}>{o.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function CMDateInput({ label, value, onChange }: {
  label: string; value: string; onChange: (v: string) => void;
}) {
  return (
    <label style={{ display: 'block', marginBottom: 12 }}>
      <span style={labelStyle}>{label}</span>
      <input type="date" value={value} onChange={e => onChange(e.target.value)} style={{ ...inputBase, cursor: 'pointer' }} />
    </label>
  );
}

export function CMMultiCheckbox({ label, options, selected, onChange }: {
  label: string; options: string[]; selected: string[]; onChange: (v: string[]) => void;
}) {
  const toggle = (opt: string) => {
    onChange(selected.includes(opt) ? selected.filter(s => s !== opt) : [...selected, opt]);
  };
  return (
    <div style={{ marginBottom: 12 }}>
      <span style={labelStyle}>{label}</span>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
        {options.map(o => (
          <label key={o} style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
            <input type="checkbox" checked={selected.includes(o)} onChange={() => toggle(o)} />
            <span style={{ fontSize: 12, color: COLORS.navy, fontFamily: FONTS.body }}>{o}</span>
          </label>
        ))}
      </div>
    </div>
  );
}
