import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';

interface MultiSelectDropdownProps {
  label: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
  multi?: boolean;
  accentColor: string;
  borderColor: string;
  inactiveTextColor: string;
  buttonIcon?: React.ReactNode;
}

export default function MultiSelectDropdown({
  label,
  options,
  selected,
  onToggle,
  multi = true,
  accentColor,
  borderColor,
  inactiveTextColor,
  buttonIcon,
}: MultiSelectDropdownProps) {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number; width: number }>({ top: 0, left: 0, width: 220 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const hasSelection = selected.length > 0;

  const safeOptions = useMemo(() => options.filter(Boolean), [options]);

  useEffect(() => {
    if (!open) return;

    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      setMenuPosition({
        top: rect.bottom + 4,
        left: rect.left,
        width: Math.max(rect.width, 200),
      });
    };

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };

    const handleWindowKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleWindowKeydown);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleWindowKeydown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setActiveIndex(0);
  }, [open]);

  const selectAtIndex = (index: number) => {
    const option = safeOptions[index];
    if (!option) return;
    onToggle(option);
    if (!multi) setOpen(false);
  };

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setOpen(true);
    }
  };

  const handleListKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((idx) => Math.min(idx + 1, safeOptions.length - 1));
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((idx) => Math.max(idx - 1, 0));
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      selectAtIndex(activeIndex);
      return;
    }
    if (event.key === 'Tab') {
      setOpen(false);
    }
  };

  const menu = open ? createPortal(
    <div
      ref={menuRef}
      role="listbox"
      id={listboxId}
      aria-multiselectable={multi || undefined}
      tabIndex={-1}
      onKeyDown={handleListKeyDown}
      style={{
        position: 'fixed',
        top: menuPosition.top,
        left: menuPosition.left,
        zIndex: 1300,
        minWidth: menuPosition.width,
        maxHeight: 260,
        overflowY: 'auto',
        background: '#fff',
        border: `1px solid ${borderColor}`,
        borderRadius: 10,
        boxShadow: '0 10px 28px rgba(15, 23, 42, 0.2)',
        padding: '6px 0',
      }}
    >
      {safeOptions.map((opt, index) => {
        const isSelected = selected.includes(opt);
        const isActive = activeIndex === index;

        return (
          <button
            key={opt}
            type="button"
            role="option"
            aria-selected={isSelected}
            onMouseEnter={() => setActiveIndex(index)}
            onClick={() => selectAtIndex(index)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              width: '100%',
              padding: '7px 14px',
              border: 'none',
              background: isSelected ? `${accentColor}12` : (isActive ? '#f1f5f9' : 'transparent'),
              color: isSelected ? accentColor : '#334155',
              cursor: 'pointer',
              textAlign: 'left',
              fontSize: 12,
              fontWeight: isSelected ? 600 : 500,
            }}
          >
            <span
              aria-hidden="true"
              style={{
                width: 16,
                height: 16,
                borderRadius: 4,
                border: `1.5px solid ${isSelected ? accentColor : '#cbd5e1'}`,
                background: isSelected ? accentColor : 'transparent',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#fff',
                fontSize: 11,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {isSelected ? '✓' : ''}
            </span>
            {opt}
          </button>
        );
      })}
    </div>,
    document.body,
  ) : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen((value) => !value)}
        onKeyDown={handleTriggerKeyDown}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          padding: '5px 10px',
          borderRadius: 8,
          border: `1px solid ${hasSelection ? `${accentColor}66` : borderColor}`,
          background: hasSelection ? `${accentColor}10` : '#fff',
          color: hasSelection ? accentColor : inactiveTextColor,
          cursor: 'pointer',
          fontSize: 12,
          fontWeight: hasSelection ? 600 : 500,
          whiteSpace: 'nowrap',
        }}
      >
        {buttonIcon}
        {label}
        {hasSelection && (
          <span
            aria-label={`${selected.length} selected`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              minWidth: 18,
              height: 18,
              borderRadius: 9,
              padding: '0 4px',
              background: accentColor,
              color: '#fff',
              fontSize: 11,
              fontWeight: 700,
            }}
          >
            {selected.length}
          </span>
        )}
        <ChevronDown style={{ width: 12, height: 12, transform: open ? 'rotate(180deg)' : undefined, transition: 'transform 0.15s' }} />
      </button>
      {menu}
    </>
  );
}
