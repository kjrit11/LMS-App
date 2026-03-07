import { ChevronDown } from 'lucide-react';
import { useEffect, useMemo, type CSSProperties } from 'react';
import { COLORS, FONTS } from '@/config/tokens';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface AppSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  style?: CSSProperties;
  selectStyle?: CSSProperties;
  dataTestId?: string;
  ariaLabel?: string;
  minWidth?: number;
}

function hasOption(value: string, options: SelectOption[]) {
  return options.some((option) => option.value === value);
}

export default function AppSelect({
  value,
  onChange,
  options,
  placeholder,
  disabled,
  style,
  selectStyle,
  dataTestId,
  ariaLabel,
  minWidth,
}: AppSelectProps) {
  const normalizedOptions = useMemo(() => {
    if (!placeholder) return options;
    return [{ value: '', label: placeholder, disabled: true }, ...options];
  }, [options, placeholder]);

  useEffect(() => {
    if (value === '' && placeholder) return;
    if (!hasOption(value, options)) {
      onChange(placeholder ? '' : options[0]?.value ?? '');
    }
  }, [onChange, options, placeholder, value]);

  return (
    <div style={{ position: 'relative', minWidth, ...style }}>
      <select
        data-testid={dataTestId}
        aria-label={ariaLabel}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        style={{
          width: '100%',
          height: 36,
          borderRadius: 8,
          border: `1px solid ${COLORS.border}`,
          background: COLORS.white,
          color: value ? COLORS.slate : COLORS.slateLight,
          fontSize: 13,
          fontWeight: 600,
          fontFamily: FONTS.body,
          padding: '0 32px 0 10px',
          outline: 'none',
          cursor: disabled ? 'not-allowed' : 'pointer',
          appearance: 'none',
          WebkitAppearance: 'none',
          MozAppearance: 'none',
          lineHeight: 1.2,
          boxSizing: 'border-box',
          position: 'relative',
          zIndex: 2,
          ...selectStyle,
        }}
        onFocus={(event) => {
          event.currentTarget.style.borderColor = COLORS.primary;
        }}
        onBlur={(event) => {
          event.currentTarget.style.borderColor = COLORS.border;
        }}
      >
        {normalizedOptions.map((option) => (
          <option key={`${option.value}-${option.label}`} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: 10,
          top: '50%',
          transform: 'translateY(-50%)',
          width: 14,
          height: 14,
          color: COLORS.slateLight,
          pointerEvents: 'none',
          zIndex: 3,
        }}
      />
    </div>
  );
}
