import { useState, useRef, useEffect, type ComponentType } from 'react';
import {
  Settings,
  Plus,
  RotateCcw,
  ChevronDown,
  Check,
  X,
  Layers,
  Users,
  UserCog,
  Trophy,
  LogOut,
  Pencil,
  Cpu,
  Sparkles,
  ChevronRight,
  KeyRound,
  UserPlus,
  AlertTriangle,
  FileText,
  Download,
} from 'lucide-react';
import { COLORS, FONTS, PERSONA_THEMES } from '@/config/tokens';
import { useAppConfig, ICON_MAP, ICON_KEYS, PLATFORM_TIER_LABELS } from '@/config/AppConfigContext';
import { PERSONAS } from '@/config/personas';
import { LOB_CONFIG } from '@/config/navigation';
import { MARKET_IDS } from '@/config/markets';
import { MARKET_LABELS } from '@/config/markets';
import { useAuth } from '@/context/AuthContext';
import { adminService, type AuditEntry, type AuditFilters } from '@/services';
import type { AIModel, AIModelCategory, MarketId } from '@/types';

/* ═══════════════════════════════════════════════════════════════
   SHARED UI HELPERS
   ═══════════════════════════════════════════════════════════════ */
type IconComp = ComponentType<{ style?: React.CSSProperties; className?: string }>;

function IconPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (key: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const SelectedIcon = ICON_MAP[value] || Settings;

  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '6px 10px',
          borderRadius: 8,
          border: `1px solid ${COLORS.border}`,
          background: COLORS.white,
          cursor: 'pointer',
          fontSize: 12,
          fontFamily: FONTS.body,
          color: COLORS.slate,
        }}
      >
        <SelectedIcon style={{ width: 14, height: 14 }} />
        <span>{value || 'Pick icon'}</span>
        <ChevronDown style={{ width: 12, height: 12, color: '#7b8fa0' }} />
      </button>
      {open && (
        <div
          style={{
            position: 'absolute',
            top: '100%',
            left: 0,
            zIndex: 50,
            marginTop: 4,
            width: 280,
            maxHeight: 240,
            overflowY: 'auto',
            background: COLORS.white,
            border: `1px solid ${COLORS.border}`,
            borderRadius: 10,
            boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
            padding: 8,
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)',
            gap: 4,
          }}
        >
          {ICON_KEYS.map((key) => {
            const Ic = ICON_MAP[key];
            const selected = key === value;
            return (
              <button
                key={key}
                type="button"
                title={key}
                onClick={() => {
                  onChange(key);
                  setOpen(false);
                }}
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 8,
                  border: selected ? `2px solid ${COLORS.slate}` : '1px solid transparent',
                  background: selected ? '#eef2f5' : 'transparent',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Ic style={{ width: 16, height: 16, color: COLORS.slate }} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SectionCard({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={{
        background: COLORS.white,
        border: `1px solid ${COLORS.border}`,
        borderRadius: 12,
        padding: '16px 20px',
        marginBottom: 12,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function InlineInput({
  placeholder,
  value,
  onChange,
  onConfirm,
  onCancel,
}: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
      <input
        autoFocus
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onConfirm();
          if (e.key === 'Escape') onCancel();
        }}
        style={{
          flex: 1,
          padding: '6px 10px',
          borderRadius: 8,
          border: `1px solid ${COLORS.border}`,
          fontSize: 13,
          fontFamily: FONTS.body,
          outline: 'none',
        }}
      />
      <button
        onClick={onConfirm}
        style={{
          width: 28,
          height: 28,
          borderRadius: 6,
          border: 'none',
          background: '#0a8a7a',
          color: '#fff',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Check style={{ width: 14, height: 14 }} />
      </button>
      <button
        onClick={onCancel}
        style={{
          width: 28,
          height: 28,
          borderRadius: 6,
          border: `1px solid ${COLORS.border}`,
          background: COLORS.white,
          color: '#7b8fa0',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <X style={{ width: 14, height: 14 }} />
      </button>
    </div>
  );
}


function EditableLabel({
  value,
  onSave,
  fontSize = 13,
  fontWeight = 500,
  color = COLORS.slate,
  fontFamily = FONTS.body,
}: {
  value: string;
  onSave: (newVal: string) => void;
  fontSize?: number;
  fontWeight?: number;
  color?: string;
  fontFamily?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);

  if (editing) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, flex: 1 }}>
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              if (draft.trim()) onSave(draft.trim());
              setEditing(false);
            }
            if (e.key === 'Escape') {
              setDraft(value);
              setEditing(false);
            }
          }}
          style={{
            flex: 1,
            padding: '3px 8px',
            borderRadius: 6,
            border: `1.5px solid #2563EB`,
            fontSize,
            fontWeight,
            fontFamily,
            color,
            outline: 'none',
            background: '#EFF6FF',
          }}
        />
        <button
          onClick={() => {
            if (draft.trim()) onSave(draft.trim());
            setEditing(false);
          }}
          style={{
            width: 22,
            height: 22,
            borderRadius: 5,
            border: 'none',
            background: '#0a8a7a',
            color: '#fff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Check style={{ width: 12, height: 12 }} />
        </button>
        <button
          onClick={() => {
            setDraft(value);
            setEditing(false);
          }}
          style={{
            width: 22,
            height: 22,
            borderRadius: 5,
            border: `1px solid ${COLORS.border}`,
            background: COLORS.white,
            color: '#7b8fa0',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <X style={{ width: 12, height: 12 }} />
        </button>
      </div>
    );
  }

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        flex: 1,
        cursor: 'pointer',
        borderRadius: 4,
        padding: '1px 4px',
        margin: '-1px -4px',
        transition: 'background 0.1s',
      }}
      onClick={() => {
        setDraft(value);
        setEditing(true);
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = '#EFF6FF')}
      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
      title="Click to edit"
    >
      <span style={{ flex: 1, fontSize, fontWeight, color, fontFamily }}>{value}</span>
      <Pencil style={{ width: 11, height: 11, color: '#3B82F6', flexShrink: 0 }} />
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TAB 1: COMPONENTS (Quality Groups & Programs)
   ═══════════════════════════════════════════════════════════════ */
function QualityProgramsTab() {
  const {
    qualityGroups,
    addQualityGroup,
    renameQualityGroup,
    updateQualityGroupIcon,
    addProgramToGroup,
    renameProgramInGroup,
  } = useAppConfig();

  const [addingProgramTo, setAddingProgramTo] = useState<string | null>(null);
  const [newProgramLabel, setNewProgramLabel] = useState('');
  const [showAddGroup, setShowAddGroup] = useState(false);
  const [newGroupLabel, setNewGroupLabel] = useState('');
  const [newGroupIcon, setNewGroupIcon] = useState('Star');

  // Reverse-lookup icon key from component for existing groups
  const iconKeyFor = (icon: IconComp): string => {
    for (const [k, v] of Object.entries(ICON_MAP)) {
      if (v === icon) return k;
    }
    return 'Star';
  };

  const handleAddProgram = (groupId: string) => {
    if (!newProgramLabel.trim()) return;
    const id = newProgramLabel.trim().toLowerCase().replace(/\s+/g, '-');
    addProgramToGroup(groupId, { id, label: newProgramLabel.trim() });
    setNewProgramLabel('');
    setAddingProgramTo(null);
  };

  const handleAddGroup = () => {
    if (!newGroupLabel.trim()) return;
    const id = newGroupLabel.trim().toLowerCase().replace(/\s+/g, '-');
    const icon = ICON_MAP[newGroupIcon] || Settings;
    addQualityGroup({
      id,
      label: newGroupLabel.trim(),
      icon,
      programs: [],
    });
    setNewGroupLabel('');
    setNewGroupIcon('Star');
    setShowAddGroup(false);
  };

  // Group quality groups by LOB for display
  const groupedByLob = LOB_CONFIG.map((lob) => ({
    lob,
    groups: qualityGroups.filter((g) => g.id.startsWith(lob.groupPrefix)),
  })).filter((entry) => entry.groups.length > 0);

  // Any groups that don't match an LOB prefix
  const unmappedGroups = qualityGroups.filter(
    (g) => !LOB_CONFIG.some((lob) => g.id.startsWith(lob.groupPrefix))
  );

  const renderGroupCard = (group: typeof qualityGroups[0]) => (
    <SectionCard key={group.id}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <IconPicker
          value={iconKeyFor(group.icon)}
          onChange={(key) => {
            const ic = ICON_MAP[key];
            if (ic) updateQualityGroupIcon(group.id, ic);
          }}
        />
        <EditableLabel
          value={group.label}
          onSave={(v) => renameQualityGroup(group.id, v)}
          fontSize={14}
          fontWeight={700}
          color={COLORS.navy}
          fontFamily={FONTS.head}
        />
      </div>

      {group.programs.map((prog) => (
        <div
          key={prog.id}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '5px 0 5px 24px',
          }}
        >
          <span
            style={{
              width: 5,
              height: 5,
              borderRadius: '50%',
              background: '#b8c4ce',
              flexShrink: 0,
            }}
          />
          <EditableLabel
            value={prog.label}
            onSave={(v) => renameProgramInGroup(group.id, prog.id, v)}
          />
        </div>
      ))}

      {addingProgramTo === group.id ? (
        <div style={{ paddingLeft: 24 }}>
          <InlineInput
            placeholder="Program name..."
            value={newProgramLabel}
            onChange={setNewProgramLabel}
            onConfirm={() => handleAddProgram(group.id)}
            onCancel={() => {
              setAddingProgramTo(null);
              setNewProgramLabel('');
            }}
          />
        </div>
      ) : (
        <button
          onClick={() => setAddingProgramTo(group.id)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            marginTop: 8,
            marginLeft: 24,
            padding: '4px 8px',
            borderRadius: 6,
            border: `1px dashed ${COLORS.border}`,
            background: 'transparent',
            cursor: 'pointer',
            fontSize: 12,
            color: '#7b8fa0',
            fontFamily: FONTS.body,
          }}
        >
          <Plus style={{ width: 12, height: 12 }} />
          Add Program
        </button>
      )}
    </SectionCard>
  );

  return (
    <div>
      {groupedByLob.map(({ lob, groups }) => {
        const LobIcon = lob.icon;
        return (
          <div key={lob.id}>
            {/* LOB header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '14px 0 8px',
                marginTop: 8,
                borderBottom: `2px solid ${lob.color}20`,
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 6,
                  background: lob.colorLight,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <LobIcon style={{ width: 13, height: 13, color: lob.color }} />
              </div>
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: lob.color,
                  fontFamily: FONTS.head,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                {lob.label}
              </span>
              <span style={{ fontSize: 11, color: '#7b8fa0', fontFamily: FONTS.body }}>
                ({groups.length} {groups.length === 1 ? 'group' : 'groups'})
              </span>
            </div>
            {groups.map(renderGroupCard)}
          </div>
        );
      })}

      {unmappedGroups.length > 0 && (
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '14px 0 8px',
              marginTop: 8,
              borderBottom: `2px solid ${COLORS.border}`,
              marginBottom: 12,
            }}
          >
            <span
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: '#7b8fa0',
                fontFamily: FONTS.head,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              Other Programs
            </span>
          </div>
          {unmappedGroups.map(renderGroupCard)}
        </div>
      )}

      {/* Add Group */}
      {showAddGroup ? (
        <SectionCard style={{ border: `1px dashed ${COLORS.slate}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <IconPicker value={newGroupIcon} onChange={setNewGroupIcon} />
            <span style={{ fontSize: 13, color: '#7b8fa0', fontFamily: FONTS.body }}>New Quality Group</span>
          </div>
          <InlineInput
            placeholder="Group name..."
            value={newGroupLabel}
            onChange={setNewGroupLabel}
            onConfirm={handleAddGroup}
            onCancel={() => {
              setShowAddGroup(false);
              setNewGroupLabel('');
            }}
          />
        </SectionCard>
      ) : (
        <button
          onClick={() => setShowAddGroup(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '10px 16px',
            borderRadius: 10,
            border: `1px dashed ${COLORS.border}`,
            background: 'transparent',
            cursor: 'pointer',
            fontSize: 13,
            fontWeight: 600,
            color: '#7b8fa0',
            fontFamily: FONTS.body,
            width: '100%',
          }}
        >
          <Plus style={{ width: 14, height: 14 }} />
          Add Quality Group
        </button>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TAB 2: NAVIGATION SECTIONS
   ═══════════════════════════════════════════════════════════════ */
function NavigationTab() {
  const {
    navSections,
    personas,
    addNavSection,
    renameNavSection,
    updateNavSectionIcon,
    addNavSubItem,
    setNavSubItemActive,
    renameNavSubItem,
    updateNavSubItemIcon,
  } = useAppConfig();

  const [addingSubTo, setAddingSubTo] = useState<string | null>(null);
  const [newSubLabel, setNewSubLabel] = useState('');
  const [newSubIcon, setNewSubIcon] = useState('Activity');
  const [showAddSection, setShowAddSection] = useState(false);
  const [newSectionLabel, setNewSectionLabel] = useState('');
  const [newSectionIcon, setNewSectionIcon] = useState('Layers');

  const iconKeyFor = (icon: IconComp): string => {
    for (const [k, v] of Object.entries(ICON_MAP)) {
      if (v === icon) return k;
    }
    return 'Layers';
  };

  const handleAddSub = (sectionId: string) => {
    if (!newSubLabel.trim()) return;
    const id = newSubLabel.trim().toLowerCase().replace(/\s+/g, '-');
    const icon = ICON_MAP[newSubIcon] || Settings;
    addNavSubItem(sectionId, { id, label: newSubLabel.trim(), icon });
    setNewSubLabel('');
    setNewSubIcon('Activity');
    setAddingSubTo(null);
  };

  const handleAddSection = () => {
    if (!newSectionLabel.trim()) return;
    const id = newSectionLabel.trim().toLowerCase().replace(/\s+/g, '-');
    const icon = ICON_MAP[newSectionIcon] || Settings;
    addNavSection({ id, label: newSectionLabel.trim(), icon });
    setNewSectionLabel('');
    setNewSectionIcon('Layers');
    setShowAddSection(false);
  };

  const personasUsing = (sectionId: string) =>
    personas.filter((p) => p.navSections.includes(sectionId)).map((p) => p.title);

  return (
    <div>
      {navSections.map((section) => {
        const usedBy = personasUsing(section.id);
        return (
          <SectionCard key={section.id}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
              <IconPicker
                value={iconKeyFor(section.icon)}
                onChange={(key) => {
                  const ic = ICON_MAP[key];
                  if (ic) updateNavSectionIcon(section.id, ic);
                }}
              />
              <EditableLabel
                value={section.label}
                onSave={(v) => renameNavSection(section.id, v)}
                fontSize={14}
                fontWeight={700}
                color={COLORS.navy}
                fontFamily={FONTS.head}
              />
              {section.isQuality && (
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 600,
                    color: '#f0a530',
                    background: '#fdf0cc',
                    padding: '2px 8px',
                    borderRadius: 10,
                    flexShrink: 0,
                  }}
                >
                  Quality
                </span>
              )}
            </div>

            {/* Used-by indicator */}
            {usedBy.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 4,
                  marginBottom: 8,
                  paddingLeft: 24,
                }}
              >
                {usedBy.map((name) => (
                  <span
                    key={name}
                    style={{
                      fontSize: 10,
                      color: '#7b8fa0',
                      background: '#eef2f5',
                      padding: '2px 6px',
                      borderRadius: 6,
                      fontFamily: FONTS.body,
                    }}
                  >
                    {name}
                  </span>
                ))}
              </div>
            )}

            {/* Sub-items */}
            {section.subs?.map((sub) => (
              <div
                key={sub.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '5px 0 5px 24px',
                }}
              >
                <IconPicker
                  value={iconKeyFor(sub.icon)}
                  onChange={(key) => {
                    const ic = ICON_MAP[key];
                    if (ic) updateNavSubItemIcon(section.id, sub.id, ic);
                  }}
                />
                <EditableLabel
                  value={sub.label}
                  onSave={(v) => renameNavSubItem(section.id, sub.id, v)}
                />
                <select
                  value={sub.active !== false ? 'active' : 'inactive'}
                  onChange={(e) => setNavSubItemActive(section.id, sub.id, e.target.value === 'active')}
                  style={{
                    marginLeft: 'auto',
                    padding: '4px 8px',
                    borderRadius: 6,
                    border: `1px solid ${COLORS.border}`,
                    background: sub.active !== false ? '#dcfce7' : '#eef2f5',
                    color: sub.active !== false ? '#15803d' : '#7b8fa0',
                    fontSize: 12,
                    fontWeight: 600,
                    fontFamily: FONTS.body,
                    cursor: 'pointer',
                    outline: 'none',
                  }}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Non-Active</option>
                </select>
              </div>
            ))}

            {addingSubTo === section.id ? (
              <div style={{ paddingLeft: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                  <IconPicker value={newSubIcon} onChange={setNewSubIcon} />
                </div>
                <InlineInput
                  placeholder="Sub-item name..."
                  value={newSubLabel}
                  onChange={setNewSubLabel}
                  onConfirm={() => handleAddSub(section.id)}
                  onCancel={() => {
                    setAddingSubTo(null);
                    setNewSubLabel('');
                  }}
                />
              </div>
            ) : (
              <button
                onClick={() => setAddingSubTo(section.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  marginTop: 8,
                  marginLeft: 24,
                  padding: '4px 8px',
                  borderRadius: 6,
                  border: `1px dashed ${COLORS.border}`,
                  background: 'transparent',
                  cursor: 'pointer',
                  fontSize: 12,
                  color: '#7b8fa0',
                  fontFamily: FONTS.body,
                }}
              >
                <Plus style={{ width: 12, height: 12 }} />
                Add Sub-Item
              </button>
            )}
          </SectionCard>
        );
      })}

      {/* Add Section */}
      {showAddSection ? (
        <SectionCard style={{ border: `1px dashed ${COLORS.slate}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <IconPicker value={newSectionIcon} onChange={setNewSectionIcon} />
            <span style={{ fontSize: 13, color: '#7b8fa0', fontFamily: FONTS.body }}>
              New Navigation Section
            </span>
          </div>
          <InlineInput
            placeholder="Section name..."
            value={newSectionLabel}
            onChange={setNewSectionLabel}
            onConfirm={handleAddSection}
            onCancel={() => {
              setShowAddSection(false);
              setNewSectionLabel('');
            }}
          />
        </SectionCard>
      ) : (
        <button
          onClick={() => setShowAddSection(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '10px 16px',
            borderRadius: 10,
            border: `1px dashed ${COLORS.border}`,
            background: 'transparent',
            cursor: 'pointer',
            fontSize: 13,
            fontWeight: 600,
            color: '#7b8fa0',
            fontFamily: FONTS.body,
            width: '100%',
          }}
        >
          <Plus style={{ width: 14, height: 14 }} />
          Add Navigation Section
        </button>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TAB 3: PERSONAS (Add / Delete / Edit per market)
   ═══════════════════════════════════════════════════════════════ */

function PersonasTab() {
  const {
    personasByMarket,
    addPersona,
    removePersona,
    updatePersona,
  } = useAppConfig();

  const [adminMarket, setAdminMarket] = useState<MarketId>('medicare');
  const personas = personasByMarket[adminMarket] || [];

  /* ── Add form state ── */
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newIconKey, setNewIconKey] = useState('Star');

  const iconKeyFor = (icon: IconComp): string => {
    for (const [k, v] of Object.entries(ICON_MAP)) {
      if (v === icon) return k;
    }
    return 'Star';
  };

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    const id = newTitle.trim().toLowerCase().replace(/\s+/g, '-');
    if (personas.some((p) => p.id === id)) {
      alert(`A persona with ID "${id}" already exists in this market.`);
      return;
    }
    const icon = ICON_MAP[newIconKey] || Settings;
    addPersona(adminMarket, {
      id,
      title: newTitle.trim(),
      name: newName.trim() || newTitle.trim(),
      description: newDescription.trim(),
      icon,
      navSections: [],
      navSubItems: [],
      qualityPrograms: [],
    });
    setNewTitle('');
    setNewName('');
    setNewDescription('');
    setNewIconKey('Star');
    setShowAddForm(false);
  };

  const handleDelete = (personaId: string, personaTitle: string) => {
    if (window.confirm(`Delete "${personaTitle}" from ${MARKET_LABELS[adminMarket]}? This cannot be undone.`)) {
      removePersona(adminMarket, personaId);
    }
  };

  return (
    <div>
      <p style={{ fontSize: 13, color: COLORS.slateLight, marginBottom: 16, fontFamily: FONTS.body }}>
        Add, edit, or remove personas for each market segment. New personas start with no section access
        — configure permissions in the Section Access tab.
      </p>

      {/* ── Market selector ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: COLORS.navy, fontFamily: FONTS.head }}>
          Market:
        </label>
        <select
          value={adminMarket}
          onChange={(e) => setAdminMarket(e.target.value as MarketId)}
          style={{
            padding: '7px 32px 7px 12px',
            borderRadius: 8,
            border: `1px solid ${COLORS.border}`,
            fontSize: 13,
            fontFamily: FONTS.body,
            fontWeight: 500,
            color: COLORS.navy,
            background: COLORS.white,
            appearance: 'none' as const,
            cursor: 'pointer',
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='10' height='6' viewBox='0 0 10 6' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M1 1L5 5L9 1' stroke='%237b8fa0' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 10px center',
          }}
        >
          {MARKET_IDS.map((m) => (
            <option key={m} value={m}>{MARKET_LABELS[m]}</option>
          ))}
        </select>
        <span style={{ fontSize: 12, color: '#7b8fa0', fontFamily: FONTS.body }}>
          {personas.length} {personas.length === 1 ? 'persona' : 'personas'}
        </span>
      </div>

      {/* ── Persona cards ── */}
      {personas.map((persona) => {
        const PIcon = persona.icon;
        return (
          <SectionCard key={persona.id}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              {/* Icon picker */}
              <IconPicker
                value={iconKeyFor(persona.icon)}
                onChange={(key) => {
                  const ic = ICON_MAP[key];
                  if (ic) updatePersona(adminMarket, persona.id, { icon: ic });
                }}
              />

              {/* Persona details */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <EditableLabel
                  value={persona.title}
                  onSave={(v) => updatePersona(adminMarket, persona.id, { title: v })}
                  fontSize={14}
                  fontWeight={700}
                  color={COLORS.navy}
                  fontFamily={FONTS.head}
                />
                <div style={{ marginTop: 4 }}>
                  <EditableLabel
                    value={persona.name}
                    onSave={(v) => updatePersona(adminMarket, persona.id, { name: v })}
                    fontSize={13}
                    fontWeight={500}
                    color={COLORS.slate}
                  />
                </div>
                <div style={{ marginTop: 4 }}>
                  <EditableLabel
                    value={persona.description || '(no description)'}
                    onSave={(v) => updatePersona(adminMarket, persona.id, { description: v })}
                    fontSize={12}
                    fontWeight={400}
                    color={'#7b8fa0'}
                  />
                </div>

                {/* Access summary badges */}
                <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                  <span
                    style={{
                      fontSize: 10,
                      color: '#7b8fa0',
                      background: '#eef2f5',
                      padding: '2px 8px',
                      borderRadius: 6,
                      fontFamily: FONTS.body,
                    }}
                  >
                    {persona.navSections.length} sections
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      color: '#7b8fa0',
                      background: '#eef2f5',
                      padding: '2px 8px',
                      borderRadius: 6,
                      fontFamily: FONTS.body,
                    }}
                  >
                    {(persona.navSubItems || []).length} sub-items
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      color: '#7b8fa0',
                      background: '#eef2f5',
                      padding: '2px 8px',
                      borderRadius: 6,
                      fontFamily: FONTS.body,
                    }}
                  >
                    {persona.qualityPrograms.length} programs
                  </span>
                </div>
              </div>

              {/* Delete button */}
              <button
                onClick={() => handleDelete(persona.id, persona.title)}
                title={`Delete ${persona.title}`}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  border: `1px solid ${COLORS.border}`,
                  background: COLORS.white,
                  color: '#7b8fa0',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#fde0dc';
                  e.currentTarget.style.color = '#e85d4a';
                  e.currentTarget.style.borderColor = '#fca5a5';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = COLORS.white;
                  e.currentTarget.style.color = '#7b8fa0';
                  e.currentTarget.style.borderColor = COLORS.border;
                }}
              >
                <X style={{ width: 14, height: 14 }} />
              </button>
            </div>
          </SectionCard>
        );
      })}

      {/* Empty state */}
      {personas.length === 0 && (
        <div
          style={{
            textAlign: 'center',
            padding: '32px 16px',
            color: '#7b8fa0',
            fontSize: 13,
            fontStyle: 'italic',
            fontFamily: FONTS.body,
          }}
        >
          No personas configured for {MARKET_LABELS[adminMarket]}.
        </div>
      )}

      {/* ── Add persona form / button ── */}
      {showAddForm ? (
        <SectionCard style={{ border: `1.5px dashed ${COLORS.slate}` }}>
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <IconPicker value={newIconKey} onChange={setNewIconKey} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, fontFamily: FONTS.body, marginBottom: 3, display: 'block' }}>
                  Title *
                </label>
                <input
                  autoFocus
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Medical Director"
                  onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') { setShowAddForm(false); setNewTitle(''); setNewName(''); setNewDescription(''); } }}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    borderRadius: 8,
                    border: `1px solid ${COLORS.border}`,
                    fontSize: 13,
                    fontFamily: FONTS.body,
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, fontFamily: FONTS.body, marginBottom: 3, display: 'block' }}>
                  Name
                </label>
                <input
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Dr. John Smith"
                  onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') { setShowAddForm(false); setNewTitle(''); setNewName(''); setNewDescription(''); } }}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    borderRadius: 8,
                    border: `1px solid ${COLORS.border}`,
                    fontSize: 13,
                    fontFamily: FONTS.body,
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div>
                <label style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, fontFamily: FONTS.body, marginBottom: 3, display: 'block' }}>
                  Description
                </label>
                <textarea
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Brief description of this persona's role and focus areas"
                  rows={2}
                  onKeyDown={(e) => { if (e.key === 'Escape') { setShowAddForm(false); setNewTitle(''); setNewName(''); setNewDescription(''); } }}
                  style={{
                    width: '100%',
                    padding: '7px 10px',
                    borderRadius: 8,
                    border: `1px solid ${COLORS.border}`,
                    fontSize: 13,
                    fontFamily: FONTS.body,
                    outline: 'none',
                    resize: 'vertical',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  onClick={handleAdd}
                  disabled={!newTitle.trim()}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '7px 16px',
                    borderRadius: 8,
                    border: 'none',
                    background: newTitle.trim() ? '#0a8a7a' : '#b8c4ce',
                    color: '#fff',
                    cursor: newTitle.trim() ? 'pointer' : 'default',
                    fontSize: 12,
                    fontWeight: 600,
                    fontFamily: FONTS.body,
                    transition: 'all 0.15s',
                  }}
                >
                  <Check style={{ width: 13, height: 13 }} />
                  Add Persona
                </button>
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    setNewTitle('');
                    setNewName('');
                    setNewDescription('');
                    setNewIconKey('Star');
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '7px 16px',
                    borderRadius: 8,
                    border: `1px solid ${COLORS.border}`,
                    background: COLORS.white,
                    color: '#7b8fa0',
                    cursor: 'pointer',
                    fontSize: 12,
                    fontWeight: 600,
                    fontFamily: FONTS.body,
                    transition: 'all 0.15s',
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </SectionCard>
      ) : (
        <button
          onClick={() => setShowAddForm(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            width: '100%',
            padding: '14px 16px',
            borderRadius: 12,
            border: `1.5px dashed ${COLORS.border}`,
            background: 'transparent',
            cursor: 'pointer',
            fontSize: 13,
            fontWeight: 600,
            color: '#7b8fa0',
            fontFamily: FONTS.body,
            transition: 'all 0.15s',
            marginTop: 4,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = '#2563EB';
            e.currentTarget.style.color = '#2563EB';
            e.currentTarget.style.background = '#EFF6FF20';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = COLORS.border;
            e.currentTarget.style.color = '#7b8fa0';
            e.currentTarget.style.background = 'transparent';
          }}
        >
          <Plus style={{ width: 14, height: 14 }} />
          Add Persona
        </button>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TAB 4: UNIFIED SECTION ACCESS (Sections + Subcategories)
   Shows each nav section as a parent row, with its sub-items
   (components) indented underneath. Quality Programs section
   shows quality groups → programs as the sub-items.
   ═══════════════════════════════════════════════════════════════ */

function ToggleBtn({
  enabled,
  onClick,
  size = 28,
}: {
  enabled: boolean;
  onClick: () => void;
  size?: number;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        width: size,
        height: size,
        borderRadius: 8,
        border: enabled ? 'none' : `1.5px solid ${COLORS.border}`,
        background: enabled ? '#0a8a7a' : COLORS.white,
        color: enabled ? '#fff' : '#b8c4ce',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.15s',
      }}
    >
      {enabled ? <Check style={{ width: 14, height: 14 }} /> : <span style={{ width: 14, height: 14 }} />}
    </button>
  );
}

function SectionAccessWithSubTabs() {
  const {
    navSections,
    qualityGroups,
    personasByMarket,
    togglePersonaNavSection,
    togglePersonaNavSubItem,
    togglePersonaQualityProgram,
  } = useAppConfig();

  // Market selector for admin
  const [adminMarket, setAdminMarket] = useState<MarketId>('medicare');
  const personas = personasByMarket[adminMarket] || [];

  // Track collapsed sections
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const toggle = (id: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // Build flat row list: section header → sub-items
  type Row =
    | { kind: 'section'; section: typeof navSections[0] }
    | { kind: 'sub'; parentId: string; subId: string; label: string; icon: IconComp }
    | { kind: 'quality-group'; parentId: string; group: typeof qualityGroups[0] }
    | { kind: 'quality-program'; parentId: string; groupId: string; programId: string; label: string };

  const rows: Row[] = [];
  for (const section of navSections) {
    rows.push({ kind: 'section', section });
    if (collapsed.has(section.id)) continue;

    if (section.isQuality) {
      // Quality Programs section → show quality groups + programs
      for (const group of qualityGroups) {
        rows.push({ kind: 'quality-group', parentId: section.id, group });
        for (const prog of group.programs) {
          rows.push({
            kind: 'quality-program',
            parentId: section.id,
            groupId: group.id,
            programId: prog.id,
            label: prog.label,
          });
        }
      }
    } else if (section.subs && section.subs.length > 0) {
      for (const sub of section.subs) {
        rows.push({
          kind: 'sub',
          parentId: section.id,
          subId: sub.id,
          label: sub.label,
          icon: sub.icon,
        });
      }
    }
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <p style={{ fontSize: 13, color: COLORS.slateLight, marginBottom: 16, fontFamily: FONTS.body }}>
        Control which sections and components each persona can access. Click a section header to expand or collapse its sub-items.
      </p>

      {/* Market selector */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: COLORS.navy, fontFamily: FONTS.head }}>
          Market:
        </label>
        <select
          value={adminMarket}
          onChange={(e) => setAdminMarket(e.target.value as MarketId)}
          style={{
            padding: '7px 32px 7px 12px',
            borderRadius: 8,
            border: `1px solid ${COLORS.border}`,
            fontSize: 13,
            fontFamily: FONTS.body,
            fontWeight: 500,
            color: COLORS.navy,
            background: COLORS.white,
            appearance: 'none',
            cursor: 'pointer',
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2394a3b8' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'right 10px center',
          }}
        >
          {MARKET_IDS.map((m) => (
            <option key={m} value={m}>{MARKET_LABELS[m]}</option>
          ))}
        </select>
      </div>
      <table
        style={{
          width: '100%',
          borderCollapse: 'separate',
          borderSpacing: 0,
          fontSize: 13,
          fontFamily: FONTS.body,
        }}
      >
        <thead>
          <tr>
            <th
              style={{
                textAlign: 'left',
                padding: '10px 14px',
                fontWeight: 700,
                color: COLORS.navy,
                fontFamily: FONTS.head,
                borderBottom: `2px solid ${COLORS.border}`,
                position: 'sticky',
                left: 0,
                background: COLORS.bg,
                minWidth: 240,
              }}
            >
              Section / Component
            </th>
            {personas.map((p) => (
              <th
                key={p.id}
                style={{
                  textAlign: 'center',
                  padding: '10px 12px',
                  fontWeight: 600,
                  color: COLORS.slate,
                  borderBottom: `2px solid ${COLORS.border}`,
                  minWidth: 100,
                  fontSize: 12,
                }}
              >
                {p.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, ri) => {
            if (row.kind === 'section') {
              const SIcon = row.section.icon;
              const isOpen = !collapsed.has(row.section.id);
              const hasSubs =
                row.section.isQuality
                  ? qualityGroups.length > 0
                  : (row.section.subs && row.section.subs.length > 0);
              return (
                <tr
                  key={`s-${row.section.id}`}
                  style={{ background: '#eef2f5' }}
                >
                  <td
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '10px 14px',
                      fontWeight: 700,
                      color: COLORS.navy,
                      fontFamily: FONTS.head,
                      borderBottom: `1px solid ${COLORS.border}`,
                      position: 'sticky',
                      left: 0,
                      background: '#eef2f5',
                      cursor: hasSubs ? 'pointer' : 'default',
                    }}
                    onClick={() => hasSubs && toggle(row.section.id)}
                  >
                    {hasSubs && (
                      <ChevronRight
                        style={{
                          width: 14,
                          height: 14,
                          color: '#7b8fa0',
                          transform: isOpen ? 'rotate(90deg)' : 'none',
                          transition: 'transform 0.15s',
                          flexShrink: 0,
                        }}
                      />
                    )}
                    <SIcon style={{ width: 15, height: 15, color: '#7b8fa0' }} />
                    {row.section.label}
                  </td>
                  {personas.map((p) => {
                    const enabled = p.navSections.includes(row.section.id);
                    return (
                      <td
                        key={p.id}
                        style={{
                          textAlign: 'center',
                          padding: '10px 12px',
                          borderBottom: `1px solid ${COLORS.border}`,
                          background: '#eef2f5',
                        }}
                      >
                        <ToggleBtn
                          enabled={enabled}
                          onClick={() => togglePersonaNavSection(adminMarket, p.id, row.section.id)}
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            }

            if (row.kind === 'sub') {
              const SubIcon = row.icon;
              return (
                <tr
                  key={`sub-${row.subId}`}
                  style={{ background: ri % 2 === 0 ? COLORS.white : '#eef2f5' }}
                >
                  <td
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      padding: '8px 14px 8px 44px',
                      fontWeight: 500,
                      color: COLORS.slate,
                      borderBottom: `1px solid ${COLORS.borderLight}`,
                      position: 'sticky',
                      left: 0,
                      background: 'inherit',
                    }}
                  >
                    <SubIcon style={{ width: 13, height: 13, color: '#7b8fa0' }} />
                    {row.label}
                  </td>
                  {personas.map((p) => {
                    const enabled = (p.navSubItems || []).includes(row.subId);
                    return (
                      <td
                        key={p.id}
                        style={{
                          textAlign: 'center',
                          padding: '8px 12px',
                          borderBottom: `1px solid ${COLORS.borderLight}`,
                        }}
                      >
                        <ToggleBtn
                          enabled={enabled}
                          onClick={() => togglePersonaNavSubItem(adminMarket, p.id, row.subId)}
                          size={24}
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            }

            if (row.kind === 'quality-group') {
              const GIcon = row.group.icon;
              return (
                <tr key={`qg-${row.group.id}`}>
                  <td
                    colSpan={1 + personas.length}
                    style={{
                      padding: '8px 14px 4px 44px',
                      fontWeight: 700,
                      fontSize: 11,
                      color: '#7b8fa0',
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                      fontFamily: FONTS.head,
                      borderBottom: `1px solid ${COLORS.borderLight}`,
                      background: '#eef2f5',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <GIcon style={{ width: 12, height: 12, color: '#7b8fa0' }} />
                      {row.group.label}
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 500,
                          color: '#7b8fa0',
                          textTransform: 'none',
                          letterSpacing: 0,
                        }}
                      >
                        ({row.group.programs.length})
                      </span>
                    </div>
                  </td>
                </tr>
              );
            }

            if (row.kind === 'quality-program') {
              return (
                <tr
                  key={`qp-${row.programId}`}
                  style={{ background: ri % 2 === 0 ? COLORS.white : '#eef2f5' }}
                >
                  <td
                    style={{
                      padding: '7px 14px 7px 60px',
                      fontWeight: 500,
                      color: COLORS.slate,
                      borderBottom: `1px solid ${COLORS.borderLight}`,
                      position: 'sticky',
                      left: 0,
                      background: 'inherit',
                      fontSize: 12,
                    }}
                  >
                    {row.label}
                  </td>
                  {personas.map((p) => {
                    const enabled = p.qualityPrograms.includes(row.programId);
                    return (
                      <td
                        key={p.id}
                        style={{
                          textAlign: 'center',
                          padding: '7px 12px',
                          borderBottom: `1px solid ${COLORS.borderLight}`,
                        }}
                      >
                        <ToggleBtn
                          enabled={enabled}
                          onClick={() => togglePersonaQualityProgram(adminMarket, p.id, row.programId)}
                          size={24}
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            }

            return null;
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TAB 4: AI INVENTORY (Platform AI vs Use Case AI)
   ═══════════════════════════════════════════════════════════════ */

const STATUS_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  active:      { bg: '#dcfce7', text: '#15803d', label: 'Active' },
  mvp:         { bg: '#fdf0cc', text: '#b45309', label: 'MVP' },
  development: { bg: '#EFF6FF', text: '#151744', label: 'In Development' },
  planned:     { bg: '#eef2f5', text: '#7b8fa0', label: 'Planned' },
};

const CATEGORY_COLORS: Record<AIModelCategory, { accent: string; bg: string; label: string }> = {
  platform: { accent: '#2563EB', bg: '#EFF6FF', label: 'Platform AI' },
  usecase:  { accent: '#0a8a7a', bg: '#ecfdf5', label: 'Use Case AI' },
};

function AIInventoryTab() {
  const { aiModels, addAIModel, updateAIModel } = useAppConfig();

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState('');
  const [newCategory, setNewCategory] = useState<AIModelCategory>('platform');
  const [newTier, setNewTier] = useState(0);
  const [newStatus, setNewStatus] = useState<AIModel['status']>('development');
  const [newDesc, setNewDesc] = useState('');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['platform', 'usecase']));

  const toggleSection = (key: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const platformModels = aiModels.filter((m) => m.category === 'platform');
  const usecaseModels = aiModels.filter((m) => m.category === 'usecase');

  // Group platform models by tier
  const platformByTier = [0, 1, 2, 3].map((t) => ({
    tier: t,
    label: PLATFORM_TIER_LABELS[t] || `Tier ${t}`,
    models: platformModels.filter((m) => m.tier === t),
  }));

  const handleAdd = () => {
    if (!newName.trim()) return;
    const id = `${newCategory === 'platform' ? 'p' : 'u'}-${newName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
    addAIModel({
      id,
      name: newName.trim(),
      type: newType.trim() || 'ML',
      category: newCategory,
      tier: newCategory === 'platform' ? newTier : 0,
      status: newStatus,
      description: newDesc.trim(),
    });
    setNewName('');
    setNewType('');
    setNewDesc('');
    setNewStatus('development');
    setShowAddForm(false);
  };

  // Summary counts
  const platformActive = platformModels.filter((m) => m.status === 'active').length;
  const platformMvp = platformModels.filter((m) => m.status === 'mvp').length;
  const usecaseActive = usecaseModels.filter((m) => m.status === 'active').length;

  const selectStyle: React.CSSProperties = {
    padding: '6px 10px',
    borderRadius: 8,
    border: `1px solid ${COLORS.border}`,
    fontSize: 12,
    fontFamily: FONTS.body,
    color: COLORS.slate,
    outline: 'none',
    background: COLORS.white,
  };

  return (
    <div>
      {/* Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total Models', value: aiModels.length, color: '#2563EB' },
          { label: 'Platform AI', value: platformModels.length, color: '#2563EB' },
          { label: 'Use Case AI', value: usecaseModels.length, color: '#0a8a7a' },
          { label: 'Active / MVP', value: `${platformActive + usecaseActive} / ${platformMvp}`, color: '#f0a530' },
        ].map((c) => (
          <div
            key={c.label}
            style={{
              background: COLORS.white,
              border: `1px solid ${COLORS.border}`,
              borderRadius: 12,
              padding: '14px 16px',
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 22, fontWeight: 800, color: c.color, fontFamily: FONTS.head }}>{c.value}</div>
            <div style={{ fontSize: 11, color: '#7b8fa0', fontFamily: FONTS.body, marginTop: 2 }}>{c.label}</div>
          </div>
        ))}
      </div>

      {/* ── Platform AI Section ── */}
      <SectionCard style={{ padding: 0, overflow: 'hidden' }}>
        <button
          onClick={() => toggleSection('platform')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            width: '100%',
            padding: '14px 20px',
            border: 'none',
            background: CATEGORY_COLORS.platform.bg,
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: CATEGORY_COLORS.platform.accent,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Cpu style={{ width: 14, height: 14, color: '#fff' }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
              Platform AI
            </div>
            <div style={{ fontSize: 11, color: '#7b8fa0', fontFamily: FONTS.body }}>
              Infrastructure-level AI components embedded in the data platform
            </div>
          </div>
          <span style={{ fontSize: 12, fontWeight: 600, color: CATEGORY_COLORS.platform.accent, marginRight: 4 }}>
            {platformModels.length} models
          </span>
          <ChevronRight
            style={{
              width: 16,
              height: 16,
              color: '#7b8fa0',
              transform: expandedSections.has('platform') ? 'rotate(90deg)' : 'none',
              transition: 'transform 0.2s',
            }}
          />
        </button>

        {expandedSections.has('platform') && (
          <div style={{ padding: '12px 20px 16px' }}>
            {platformByTier.map((tierGroup) => (
              <div key={tierGroup.tier} style={{ marginBottom: 16 }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    marginBottom: 8,
                    padding: '6px 10px',
                    background: '#eef2f5',
                    borderRadius: 8,
                    borderLeft: `3px solid ${CATEGORY_COLORS.platform.accent}`,
                  }}
                >
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: CATEGORY_COLORS.platform.accent,
                      fontFamily: FONTS.head,
                      textTransform: 'uppercase',
                      letterSpacing: '0.5px',
                    }}
                  >
                    Tier {tierGroup.tier}
                  </span>
                  <span style={{ fontSize: 12, fontWeight: 600, color: COLORS.navy, fontFamily: FONTS.head }}>
                    {tierGroup.label}
                  </span>
                  <span style={{ fontSize: 10, color: '#7b8fa0' }}>({tierGroup.models.length})</span>
                </div>

                {tierGroup.models.map((model) => {
                  const st = STATUS_COLORS[model.status] || STATUS_COLORS.planned;
                  return (
                    <div
                      key={model.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        padding: '8px 12px 8px 24px',
                        borderBottom: `1px solid ${COLORS.borderLight}`,
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <EditableLabel
                          value={model.name}
                          onSave={(v) => updateAIModel(model.id, { name: v })}
                          fontSize={13}
                          fontWeight={600}
                          color={COLORS.slate}
                        />
                      </div>
                      <span
                        style={{
                          fontSize: 10,
                          color: '#7b8fa0',
                          background: '#eef2f5',
                          padding: '2px 8px',
                          borderRadius: 6,
                          whiteSpace: 'nowrap',
                          fontFamily: FONTS.body,
                        }}
                      >
                        {model.type}
                      </span>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 600,
                          color: st.text,
                          background: st.bg,
                          padding: '2px 8px',
                          borderRadius: 10,
                          whiteSpace: 'nowrap',
                          fontFamily: FONTS.body,
                        }}
                      >
                        {st.label}
                      </span>
                      <select
                        value={model.status}
                        onChange={(e) => updateAIModel(model.id, { status: e.target.value as AIModel['status'] })}
                        style={{ ...selectStyle, padding: '3px 6px', fontSize: 11, width: 90 }}
                      >
                        <option value="active">Active</option>
                        <option value="mvp">MVP</option>
                        <option value="development">Dev</option>
                        <option value="planned">Planned</option>
                      </select>
                    </div>
                  );
                })}
                {tierGroup.models.length === 0 && (
                  <div style={{ padding: '8px 24px', fontSize: 12, color: '#7b8fa0', fontStyle: 'italic' }}>
                    No models in this tier
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* ── Use Case AI Section ── */}
      <SectionCard style={{ padding: 0, overflow: 'hidden' }}>
        <button
          onClick={() => toggleSection('usecase')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            width: '100%',
            padding: '14px 20px',
            border: 'none',
            background: CATEGORY_COLORS.usecase.bg,
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: CATEGORY_COLORS.usecase.accent,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Sparkles style={{ width: 14, height: 14, color: '#fff' }} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
              Use Case AI
            </div>
            <div style={{ fontSize: 11, color: '#7b8fa0', fontFamily: FONTS.body }}>
              Business-specific serving endpoints and prediction models
            </div>
          </div>
          <span style={{ fontSize: 12, fontWeight: 600, color: CATEGORY_COLORS.usecase.accent, marginRight: 4 }}>
            {usecaseModels.length} endpoints
          </span>
          <ChevronRight
            style={{
              width: 16,
              height: 16,
              color: '#7b8fa0',
              transform: expandedSections.has('usecase') ? 'rotate(90deg)' : 'none',
              transition: 'transform 0.2s',
            }}
          />
        </button>

        {expandedSections.has('usecase') && (
          <div style={{ padding: '12px 20px 16px' }}>
            {usecaseModels.map((model) => {
              const st = STATUS_COLORS[model.status] || STATUS_COLORS.planned;
              return (
                <div
                  key={model.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '8px 12px',
                    borderBottom: `1px solid ${COLORS.borderLight}`,
                  }}
                >
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <EditableLabel
                      value={model.name}
                      onSave={(v) => updateAIModel(model.id, { name: v })}
                      fontSize={13}
                      fontWeight={600}
                      color={COLORS.slate}
                    />
                  </div>
                  <span
                    style={{
                      fontSize: 10,
                      color: '#7b8fa0',
                      background: '#eef2f5',
                      padding: '2px 8px',
                      borderRadius: 6,
                      whiteSpace: 'nowrap',
                      fontFamily: FONTS.body,
                    }}
                  >
                    {model.type}
                  </span>
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 600,
                      color: st.text,
                      background: st.bg,
                      padding: '2px 8px',
                      borderRadius: 10,
                      whiteSpace: 'nowrap',
                      fontFamily: FONTS.body,
                    }}
                  >
                    {st.label}
                  </span>
                  <select
                    value={model.status}
                    onChange={(e) => updateAIModel(model.id, { status: e.target.value as AIModel['status'] })}
                    style={{ ...selectStyle, padding: '3px 6px', fontSize: 11, width: 90 }}
                  >
                    <option value="active">Active</option>
                    <option value="mvp">MVP</option>
                    <option value="development">Dev</option>
                    <option value="planned">Planned</option>
                  </select>
                </div>
              );
            })}
            {usecaseModels.length === 0 && (
              <div style={{ padding: '8px 12px', fontSize: 12, color: '#7b8fa0', fontStyle: 'italic' }}>
                No use case models
              </div>
            )}
          </div>
        )}
      </SectionCard>

      {/* ── Add New Model ── */}
      {showAddForm ? (
        <SectionCard style={{ border: `1px dashed ${COLORS.slate}` }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 12 }}>
            Add AI Model
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
            <input
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Model name..."
              style={{ ...selectStyle, padding: '8px 12px', fontSize: 13 }}
            />
            <input
              value={newType}
              onChange={(e) => setNewType(e.target.value)}
              placeholder="Type (e.g. ML, RAG, LLM, Agent)..."
              style={{ ...selectStyle, padding: '8px 12px', fontSize: 13 }}
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 10 }}>
            <select value={newCategory} onChange={(e) => setNewCategory(e.target.value as AIModelCategory)} style={selectStyle}>
              <option value="platform">Platform AI</option>
              <option value="usecase">Use Case AI</option>
            </select>
            {newCategory === 'platform' && (
              <select value={newTier} onChange={(e) => setNewTier(Number(e.target.value))} style={selectStyle}>
                <option value={0}>Tier 0 — Core</option>
                <option value={1}>Tier 1 — Ingestion</option>
                <option value={2}>Tier 2 — Quality</option>
                <option value={3}>Tier 3 — Activation</option>
              </select>
            )}
            <select value={newStatus} onChange={(e) => setNewStatus(e.target.value as AIModel['status'])} style={selectStyle}>
              <option value="active">Active</option>
              <option value="mvp">MVP</option>
              <option value="development">In Development</option>
              <option value="planned">Planned</option>
            </select>
          </div>
          <textarea
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Description..."
            rows={2}
            style={{ ...selectStyle, width: '100%', padding: '8px 12px', fontSize: 12, resize: 'vertical', marginBottom: 10, boxSizing: 'border-box' }}
          />
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={handleAdd}
              style={{
                padding: '8px 16px',
                borderRadius: 8,
                border: 'none',
                background: '#0a8a7a',
                color: '#fff',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 600,
                fontFamily: FONTS.body,
              }}
            >
              <Check style={{ width: 12, height: 12, marginRight: 4 }} />
              Add Model
            </button>
            <button
              onClick={() => { setShowAddForm(false); setNewName(''); setNewType(''); setNewDesc(''); }}
              style={{
                padding: '8px 16px',
                borderRadius: 8,
                border: `1px solid ${COLORS.border}`,
                background: COLORS.white,
                color: '#7b8fa0',
                cursor: 'pointer',
                fontSize: 12,
                fontWeight: 600,
                fontFamily: FONTS.body,
              }}
            >
              Cancel
            </button>
          </div>
        </SectionCard>
      ) : (
        <button
          onClick={() => setShowAddForm(true)}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '10px 16px',
            borderRadius: 10,
            border: `1px dashed ${COLORS.border}`,
            background: 'transparent',
            cursor: 'pointer',
            fontSize: 13,
            fontWeight: 600,
            color: '#7b8fa0',
            fontFamily: FONTS.body,
            width: '100%',
          }}
        >
          <Plus style={{ width: 14, height: 14 }} />
          Add AI Model
        </button>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   USERS TAB
   ═══════════════════════════════════════════════════════════════ */

interface AdminUserProfile {
  id: string;
  email: string;
  displayName: string;
  role: string;
  personaId?: string | null;
  isActive?: boolean;
  createdAt?: string;
}

function UsersTab() {
  const auth = useAuth();
  const isAdmin = auth.user?.role === 'admin';

  const [users, setUsers] = useState<AdminUserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingUser, setEditingUser] = useState<AdminUserProfile | null>(null);
  const [deactivateConfirm, setDeactivateConfirm] = useState<AdminUserProfile | null>(null);

  // Add User form state
  const [addName, setAddName] = useState('');
  const [addEmail, setAddEmail] = useState('');
  const [addPassword, setAddPassword] = useState('');
  const [addRole, setAddRole] = useState<string>('care_coordinator');
  const [addPersonaId, setAddPersonaId] = useState<string | null>(null);
  const [addError, setAddError] = useState('');

  // Edit User form state
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState<string>('care_coordinator');
  const [editPersonaId, setEditPersonaId] = useState<string | null>(null);
  const [editError, setEditError] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await adminService.listUsers();
      setUsers(data as AdminUserProfile[]);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleAddUser = async () => {
    if (!addName.trim() || !addEmail.trim() || !addPassword.trim()) {
      setAddError('All fields are required');
      return;
    }
    if (addPassword.trim().length < 4) {
      setAddError('Password must be at least 4 characters');
      return;
    }
    try {
      await adminService.createUser({
        displayName: addName.trim(),
        email: addEmail.trim(),
        password: addPassword.trim(),
        role: addRole,
        personaId: addPersonaId ?? undefined,
      });
      setAddName('');
      setAddEmail('');
      setAddPassword('');
      setAddRole('care_coordinator');
      setAddPersonaId(null);
      setAddError('');
      setShowAddForm(false);
      showToast(`User "${addName.trim()}" added successfully`);
      await loadUsers();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to create user';
      setAddError(message);
    }
  };

  const openEditModal = (u: AdminUserProfile) => {
    setEditingUser(u);
    setEditName(u.displayName);
    setEditEmail(u.email);
    setEditRole(u.role);
    setEditPersonaId(u.personaId ?? null);
    setEditError('');
  };

  const handleEditSave = async () => {
    if (!editingUser) return;
    if (!editName.trim() || !editEmail.trim()) {
      setEditError('Name and email are required');
      return;
    }
    if (editingUser.id === auth.user?.id && editingUser.role === 'admin' && editRole !== 'admin') {
      setEditError('You cannot demote yourself from admin');
      return;
    }
    try {
      await adminService.updateUser(editingUser.id, {
        displayName: editName.trim(),
        email: editEmail.trim(),
        role: editRole,
        personaId: editPersonaId,
      });
      setEditingUser(null);
      showToast(`User "${editName.trim()}" updated`);
      await loadUsers();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to update user';
      setEditError(message);
    }
  };

  const handleDeactivate = (u: AdminUserProfile) => {
    if (u.id === auth.user?.id) {
      showToast('You cannot deactivate your own account');
      return;
    }
    setDeactivateConfirm(u);
  };

  const confirmDeactivate = async () => {
    if (!deactivateConfirm) return;
    try {
      await adminService.deactivateUser(deactivateConfirm.id);
      showToast(`User "${deactivateConfirm.displayName}" deactivated`);
      setDeactivateConfirm(null);
      await loadUsers();
    } catch (err) {
      console.error('Failed to deactivate user:', err);
    }
  };

  const handleReactivate = async (u: AdminUserProfile) => {
    try {
      await adminService.reactivateUser(u.id);
      showToast(`User "${u.displayName}" reactivated`);
      await loadUsers();
    } catch (err) {
      console.error('Failed to reactivate user:', err);
    }
  };

  const getPersonaLabel = (personaId: string | null | undefined) => {
    if (!personaId) return 'All Access';
    const p = PERSONAS.find((x) => x.id === personaId);
    return p ? p.title : personaId;
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'admin': return 'Admin';
      case 'care_coordinator': return 'Care Coordinator';
      case 'manager': return 'Manager';
      default: return role;
    }
  };

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return '#151744';
      case 'care_coordinator': return '#2563EB';
      case 'manager': return '#7C3AED';
      default: return '#64748B';
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 12px', borderRadius: 8,
    border: `1.5px solid ${COLORS.border}`, fontSize: 13,
    fontFamily: FONTS.body, outline: 'none', background: '#fff',
    boxSizing: 'border-box' as const, transition: 'border-color 0.15s',
  };

  const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.slate, marginBottom: 4,
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 0' }}>
        <div style={{
          width: 32, height: 32, border: '3px solid #e2e8f0', borderTopColor: '#2563EB',
          borderRadius: '50%', animation: 'spin 0.8s linear infinite',
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <span style={{ marginLeft: 12, fontSize: 14, color: COLORS.slateLight, fontFamily: FONTS.body }}>
          Loading users...
        </span>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>
            User Management
          </h3>
          <p style={{ fontSize: 13, color: COLORS.slateLight, margin: '4px 0 0' }}>
            {isAdmin ? 'Manage application user accounts' : 'Application user accounts'}
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={loadUsers}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', borderRadius: 8,
              border: `1px solid ${COLORS.border}`, background: COLORS.white, color: COLORS.slate, cursor: 'pointer',
              fontSize: 13, fontWeight: 600, fontFamily: FONTS.body, transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#f1f5f9')}
            onMouseLeave={(e) => (e.currentTarget.style.background = COLORS.white)}
          >
            <RotateCcw style={{ width: 14, height: 14 }} />
            Refresh
          </button>
        )}
      </div>

      {/* Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total Users', value: users.length, color: '#2563EB' },
          { label: 'Active', value: users.filter((u) => u.isActive !== false).length, color: '#10B981' },
          { label: 'Admins', value: users.filter((u) => u.role === 'admin').length, color: '#151744' },
          { label: 'Inactive', value: users.filter((u) => u.isActive === false).length, color: '#64748B' },
        ].map((s) => (
          <SectionCard key={s.label} style={{ textAlign: 'center', padding: '14px 16px' }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: s.color, fontFamily: FONTS.head }}>{s.value}</div>
            <div style={{ fontSize: 12, color: COLORS.slateLight, marginTop: 2 }}>{s.label}</div>
          </SectionCard>
        ))}
      </div>

      {/* Read-only message for non-admins */}
      {!isAdmin && (
        <SectionCard style={{ marginBottom: 16, padding: '12px 16px', background: '#EFF6FF', border: '1px solid #BFDBFE' }}>
          <div style={{ fontSize: 13, color: '#1E40AF', lineHeight: '20px' }}>
            Contact an administrator to manage user accounts.
          </div>
        </SectionCard>
      )}

      {/* Add User button (admin only) */}
      {isAdmin && !showAddForm && (
        <button
          onClick={() => setShowAddForm(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '10px 16px', borderRadius: 10,
            border: `1.5px dashed ${COLORS.border}`, background: 'transparent', cursor: 'pointer',
            fontSize: 13, fontWeight: 600, color: '#2563EB', fontFamily: FONTS.body,
            width: '100%', justifyContent: 'center', marginBottom: 16, transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#EFF6FF'; e.currentTarget.style.borderColor = '#93c5fd'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = COLORS.border; }}
        >
          <UserPlus style={{ width: 15, height: 15 }} />
          Add New User
        </button>
      )}

      {/* Add User Form (admin only) */}
      {isAdmin && showAddForm && (
        <SectionCard style={{ marginBottom: 16, padding: '20px', border: '1.5px solid #93c5fd' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h4 style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>
              Add New User
            </h4>
            <button onClick={() => { setShowAddForm(false); setAddError(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
              <X style={{ width: 16, height: 16, color: COLORS.slateLight }} />
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label style={labelStyle}>Display Name *</label>
              <input
                value={addName} onChange={(e) => { setAddName(e.target.value); setAddError(''); }}
                placeholder="Jane Doe" style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                onBlur={(e) => (e.target.style.borderColor = COLORS.border)}
              />
            </div>
            <div>
              <label style={labelStyle}>Email *</label>
              <input
                type="email" value={addEmail} onChange={(e) => { setAddEmail(e.target.value); setAddError(''); }}
                placeholder="jane@careintelligence.com" style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                onBlur={(e) => (e.target.style.borderColor = COLORS.border)}
              />
            </div>
            <div>
              <label style={labelStyle}>Password *</label>
              <input
                type="password" value={addPassword} onChange={(e) => { setAddPassword(e.target.value); setAddError(''); }}
                placeholder="Min 4 characters" style={inputStyle}
                onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                onBlur={(e) => (e.target.style.borderColor = COLORS.border)}
              />
            </div>
            <div>
              <label style={labelStyle}>Role</label>
              <select
                value={addRole} onChange={(e) => setAddRole(e.target.value)}
                style={{ ...inputStyle, cursor: 'pointer' }}
              >
                <option value="care_coordinator">Care Coordinator</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={labelStyle}>Default Persona</label>
              <select
                value={addPersonaId ?? ''} onChange={(e) => setAddPersonaId(e.target.value || null)}
                style={{ ...inputStyle, cursor: 'pointer' }}
              >
                <option value="">All Access (no default)</option>
                {PERSONAS.map((p) => (
                  <option key={p.id} value={p.id}>{p.title} — {p.name}</option>
                ))}
              </select>
            </div>
          </div>
          {addError && (
            <div style={{ marginTop: 12, padding: '8px 12px', borderRadius: 8, background: '#FEF2F2', border: '1px solid #FECACA', fontSize: 12, color: '#DC2626', fontWeight: 500 }}>
              {addError}
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
            <button
              onClick={() => { setShowAddForm(false); setAddError(''); }}
              style={{
                padding: '8px 16px', borderRadius: 8, border: `1px solid ${COLORS.border}`,
                background: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: COLORS.slate, fontFamily: FONTS.body,
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleAddUser}
              style={{
                padding: '8px 16px', borderRadius: 8, border: 'none',
                background: '#2563EB', color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: FONTS.body,
              }}
            >
              Add User
            </button>
          </div>
        </SectionCard>
      )}

      {/* User List Table */}
      <SectionCard style={{ padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, fontFamily: FONTS.body }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: `1px solid ${COLORS.borderLight}` }}>
              {['Name', 'Email', 'Role', 'Status', 'Default Persona', 'Created', ...(isAdmin ? ['Actions'] : [])].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 600,
                    color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.05em',
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u, idx) => (
              <tr
                key={u.id}
                style={{
                  borderBottom: idx < users.length - 1 ? `1px solid ${COLORS.borderLight}` : 'none',
                  transition: 'background 0.1s',
                  opacity: u.isActive === false ? 0.6 : 1,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                <td style={{ padding: '12px 14px', fontWeight: 600, color: COLORS.navy }}>
                  {u.displayName}
                  {u.id === auth.user?.id && (
                    <span style={{ fontSize: 10, color: COLORS.slateLight, marginLeft: 6 }}>(you)</span>
                  )}
                </td>
                <td style={{ padding: '12px 14px', color: COLORS.slate }}>
                  {u.email}
                </td>
                <td style={{ padding: '12px 14px' }}>
                  <span
                    style={{
                      display: 'inline-block', padding: '2px 10px', borderRadius: 20,
                      fontSize: 11, fontWeight: 600,
                      background: getRoleBadgeColor(u.role),
                      color: '#fff',
                    }}
                  >
                    {getRoleLabel(u.role)}
                  </span>
                </td>
                <td style={{ padding: '12px 14px' }}>
                  <span
                    style={{
                      display: 'inline-block', padding: '2px 10px', borderRadius: 20,
                      fontSize: 11, fontWeight: 600,
                      background: u.isActive !== false ? '#DCFCE7' : '#F1F5F9',
                      color: u.isActive !== false ? '#15803D' : '#64748B',
                    }}
                  >
                    {u.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td style={{ padding: '12px 14px', color: COLORS.slate, fontSize: 12 }}>
                  {getPersonaLabel(u.personaId)}
                </td>
                <td style={{ padding: '12px 14px', color: COLORS.slateLight, fontSize: 12 }}>
                  {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                </td>
                {isAdmin && (
                  <td style={{ padding: '12px 14px' }}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => openEditModal(u)}
                        style={{
                          display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px', borderRadius: 6,
                          border: `1px solid ${COLORS.border}`, background: '#fff', cursor: 'pointer',
                          fontSize: 11, fontWeight: 600, color: '#2563EB', fontFamily: FONTS.body,
                        }}
                      >
                        <Pencil style={{ width: 11, height: 11 }} />
                        Edit
                      </button>
                      {u.isActive !== false ? (
                        <button
                          onClick={() => handleDeactivate(u)}
                          disabled={u.id === auth.user?.id}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px', borderRadius: 6,
                            border: `1px solid ${u.id === auth.user?.id ? COLORS.borderLight : '#FECACA'}`,
                            background: u.id === auth.user?.id ? '#f8fafc' : '#fff',
                            cursor: u.id === auth.user?.id ? 'not-allowed' : 'pointer',
                            fontSize: 11, fontWeight: 600,
                            color: u.id === auth.user?.id ? COLORS.slateLight : '#DC2626',
                            fontFamily: FONTS.body,
                            opacity: u.id === auth.user?.id ? 0.5 : 1,
                          }}
                        >
                          <X style={{ width: 11, height: 11 }} />
                          Deactivate
                        </button>
                      ) : (
                        <button
                          onClick={() => handleReactivate(u)}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 4, padding: '5px 10px', borderRadius: 6,
                            border: `1px solid #BBF7D0`,
                            background: '#fff', cursor: 'pointer',
                            fontSize: 11, fontWeight: 600, color: '#15803D', fontFamily: FONTS.body,
                          }}
                        >
                          <Check style={{ width: 11, height: 11 }} />
                          Reactivate
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={isAdmin ? 7 : 6} style={{ padding: '32px 14px', textAlign: 'center', color: COLORS.slateLight, fontStyle: 'italic' }}>
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </SectionCard>

      {/* Edit User Modal */}
      {editingUser && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
          }}
          onClick={() => setEditingUser(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#fff', borderRadius: 16, padding: '28px 28px 24px', width: '100%', maxWidth: 480,
              boxShadow: '0 24px 64px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>
                Edit User
              </h3>
              <button onClick={() => setEditingUser(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
                <X style={{ width: 18, height: 18, color: COLORS.slateLight }} />
              </button>
            </div>
            <div style={{ display: 'grid', gap: 14 }}>
              <div>
                <label style={labelStyle}>Display Name</label>
                <input value={editName} onChange={(e) => { setEditName(e.target.value); setEditError(''); }} style={inputStyle}
                  onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.target.style.borderColor = COLORS.border)}
                />
              </div>
              <div>
                <label style={labelStyle}>Email</label>
                <input type="email" value={editEmail} onChange={(e) => { setEditEmail(e.target.value); setEditError(''); }} style={inputStyle}
                  onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.target.style.borderColor = COLORS.border)}
                />
              </div>
              <div>
                <label style={labelStyle}>Role</label>
                <select value={editRole} onChange={(e) => setEditRole(e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                  <option value="care_coordinator">Care Coordinator</option>
                  <option value="manager">Manager</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label style={labelStyle}>Default Persona</label>
                <select value={editPersonaId ?? ''} onChange={(e) => setEditPersonaId(e.target.value || null)} style={{ ...inputStyle, cursor: 'pointer' }}>
                  <option value="">All Access (no default)</option>
                  {PERSONAS.map((p) => (
                    <option key={p.id} value={p.id}>{p.title} — {p.name}</option>
                  ))}
                </select>
              </div>
            </div>
            {editError && (
              <div style={{ marginTop: 12, padding: '8px 12px', borderRadius: 8, background: '#FEF2F2', border: '1px solid #FECACA', fontSize: 12, color: '#DC2626', fontWeight: 500 }}>
                {editError}
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
              <button
                onClick={() => setEditingUser(null)}
                style={{
                  padding: '9px 18px', borderRadius: 8, border: `1px solid ${COLORS.border}`,
                  background: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: COLORS.slate, fontFamily: FONTS.body,
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleEditSave}
                style={{
                  padding: '9px 18px', borderRadius: 8, border: 'none',
                  background: '#2563EB', color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: FONTS.body,
                }}
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deactivate Confirmation Modal */}
      {deactivateConfirm && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(4px)',
          }}
          onClick={() => setDeactivateConfirm(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#fff', borderRadius: 16, padding: '28px', width: '100%', maxWidth: 400,
              boxShadow: '0 24px 64px rgba(0,0,0,0.2)', textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 48, height: 48, borderRadius: 12, background: '#FEF2F2',
                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px',
              }}
            >
              <AlertTriangle style={{ width: 24, height: 24, color: '#DC2626' }} />
            </div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 8 }}>
              Deactivate User
            </h3>
            <p style={{ fontSize: 13, color: COLORS.slateLight, lineHeight: 1.5, marginBottom: 20 }}>
              Are you sure you want to deactivate <strong>{deactivateConfirm.displayName}</strong>? They will no longer be able to log in.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
              <button
                onClick={() => setDeactivateConfirm(null)}
                style={{
                  padding: '9px 20px', borderRadius: 8, border: `1px solid ${COLORS.border}`,
                  background: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: COLORS.slate, fontFamily: FONTS.body,
                }}
              >
                Cancel
              </button>
              <button
                onClick={confirmDeactivate}
                style={{
                  padding: '9px 20px', borderRadius: 8, border: 'none',
                  background: '#DC2626', color: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600, fontFamily: FONTS.body,
                }}
              >
                Deactivate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
            padding: '10px 20px', borderRadius: 10, background: '#10B981', color: '#fff',
            fontSize: 13, fontWeight: 600, boxShadow: '0 4px 16px rgba(0,0,0,0.15)', zIndex: 1001,
            display: 'flex', alignItems: 'center', gap: 6,
          }}
        >
          <Check style={{ width: 14, height: 14 }} />
          {toast}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   AUDIT LOG TAB
   ═══════════════════════════════════════════════════════════════ */

const AUDIT_ACTION_OPTIONS = [
  '', 'CREATE', 'REGISTER', 'UPDATE', 'EDIT', 'DELETE', 'DEACTIVATE',
  'LOGIN', 'LOGOUT', 'VIEW', 'EXPORT',
];

const AUDIT_ENTITY_OPTIONS = [
  '', 'USER', 'MEMBER', 'CARE_PLAN', 'ASSESSMENT', 'CARE_GAP', 'NOTE',
  'OUTREACH', 'REFERRAL', 'CONFIG', 'SESSION',
];

function getActionBadgeColor(action: string): string {
  const upper = action.toUpperCase();
  if (upper.includes('CREATE') || upper.includes('REGISTER')) return '#10B981';
  if (upper.includes('UPDATE') || upper.includes('EDIT')) return '#2563EB';
  if (upper.includes('DELETE') || upper.includes('DEACTIVAT')) return '#DC2626';
  if (upper.includes('LOGIN') || upper.includes('LOGOUT')) return '#F59E0B';
  return '#64748B';
}

interface AuditLogData {
  total: number;
  offset: number;
  limit: number;
  results: AuditEntry[];
}

function AuditLogTab() {
  const [auditData, setAuditData] = useState<AuditLogData | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [filters, setFilters] = useState<AuditFilters>({
    startDate: '',
    endDate: '',
    performedBy: '',
    action: '',
    entity: '',
  });

  const loadAuditLog = async () => {
    setLoading(true);
    try {
      const cleanFilters: AuditFilters = {};
      if (filters.startDate) cleanFilters.startDate = filters.startDate;
      if (filters.endDate) cleanFilters.endDate = filters.endDate;
      if (filters.performedBy) cleanFilters.performedBy = filters.performedBy;
      if (filters.action) cleanFilters.action = filters.action;
      if (filters.entity) cleanFilters.entity = filters.entity;

      const response = await adminService.getAuditLog({
        ...cleanFilters,
        limit: 25,
        offset: page * 25,
      });
      setAuditData(response);
    } catch (err) {
      console.error('Failed to load audit log:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuditLog();
  }, [page]);

  const handleApplyFilters = () => {
    setPage(0);
    loadAuditLog();
  };

  const handleClearFilters = () => {
    setFilters({ startDate: '', endDate: '', performedBy: '', action: '', entity: '' });
    setPage(0);
    // loadAuditLog will be called by the page change effect
    setTimeout(() => loadAuditLog(), 0);
  };

  const handleExport = async () => {
    try {
      const cleanFilters: AuditFilters = {};
      if (filters.startDate) cleanFilters.startDate = filters.startDate;
      if (filters.endDate) cleanFilters.endDate = filters.endDate;
      if (filters.performedBy) cleanFilters.performedBy = filters.performedBy;
      if (filters.action) cleanFilters.action = filters.action;
      if (filters.entity) cleanFilters.entity = filters.entity;

      const blob = await adminService.exportAuditCsv(cleanFilters);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export:', err);
    }
  };

  const totalPages = auditData ? Math.ceil(auditData.total / 25) : 0;

  const filterInputStyle: React.CSSProperties = {
    padding: '8px 10px', borderRadius: 8,
    border: `1.5px solid ${COLORS.border}`, fontSize: 12,
    fontFamily: FONTS.body, outline: 'none', background: '#fff',
    boxSizing: 'border-box' as const, transition: 'border-color 0.15s',
    width: '100%',
  };

  const filterLabelStyle: React.CSSProperties = {
    display: 'block', fontSize: 11, fontWeight: 600, color: COLORS.slateLight,
    marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.03em',
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, margin: 0 }}>
            Audit Log
          </h3>
          <p style={{ fontSize: 13, color: COLORS.slateLight, margin: '4px 0 0' }}>
            Track all user actions and system changes
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={handleExport}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', borderRadius: 8,
              border: `1px solid ${COLORS.border}`, background: COLORS.white, color: COLORS.slate, cursor: 'pointer',
              fontSize: 13, fontWeight: 600, fontFamily: FONTS.body, transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#f1f5f9')}
            onMouseLeave={(e) => (e.currentTarget.style.background = COLORS.white)}
          >
            <Download style={{ width: 14, height: 14 }} />
            Export CSV
          </button>
          <button
            onClick={loadAuditLog}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '9px 18px', borderRadius: 8,
              border: `1px solid ${COLORS.border}`, background: COLORS.white, color: COLORS.slate, cursor: 'pointer',
              fontSize: 13, fontWeight: 600, fontFamily: FONTS.body, transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = '#f1f5f9')}
            onMouseLeave={(e) => (e.currentTarget.style.background = COLORS.white)}
          >
            <RotateCcw style={{ width: 14, height: 14 }} />
            Refresh
          </button>
        </div>
      </div>

      {/* Filters */}
      <SectionCard style={{ marginBottom: 16 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12, marginBottom: 12 }}>
          <div>
            <label style={filterLabelStyle}>Start Date</label>
            <input
              type="date"
              value={filters.startDate || ''}
              onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
              style={filterInputStyle}
              onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
              onBlur={(e) => (e.target.style.borderColor = COLORS.border)}
            />
          </div>
          <div>
            <label style={filterLabelStyle}>End Date</label>
            <input
              type="date"
              value={filters.endDate || ''}
              onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
              style={filterInputStyle}
              onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
              onBlur={(e) => (e.target.style.borderColor = COLORS.border)}
            />
          </div>
          <div>
            <label style={filterLabelStyle}>Performed By</label>
            <input
              type="text"
              placeholder="User name or email"
              value={filters.performedBy || ''}
              onChange={(e) => setFilters((f) => ({ ...f, performedBy: e.target.value }))}
              style={filterInputStyle}
              onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
              onBlur={(e) => (e.target.style.borderColor = COLORS.border)}
            />
          </div>
          <div>
            <label style={filterLabelStyle}>Action</label>
            <select
              value={filters.action || ''}
              onChange={(e) => setFilters((f) => ({ ...f, action: e.target.value }))}
              style={{ ...filterInputStyle, cursor: 'pointer' }}
            >
              <option value="">All Actions</option>
              {AUDIT_ACTION_OPTIONS.filter(Boolean).map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={filterLabelStyle}>Entity</label>
            <select
              value={filters.entity || ''}
              onChange={(e) => setFilters((f) => ({ ...f, entity: e.target.value }))}
              style={{ ...filterInputStyle, cursor: 'pointer' }}
            >
              <option value="">All Entities</option>
              {AUDIT_ENTITY_OPTIONS.filter(Boolean).map((e) => (
                <option key={e} value={e}>{e}</option>
              ))}
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button
            onClick={handleClearFilters}
            style={{
              padding: '7px 14px', borderRadius: 8, border: `1px solid ${COLORS.border}`,
              background: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600, color: COLORS.slate, fontFamily: FONTS.body,
            }}
          >
            Clear
          </button>
          <button
            onClick={handleApplyFilters}
            style={{
              padding: '7px 14px', borderRadius: 8, border: 'none',
              background: '#2563EB', color: '#fff', cursor: 'pointer', fontSize: 12, fontWeight: 600, fontFamily: FONTS.body,
            }}
          >
            Apply Filters
          </button>
        </div>
      </SectionCard>

      {/* Results Summary */}
      {auditData && !loading && (
        <div style={{ fontSize: 12, color: COLORS.slateLight, marginBottom: 8, fontFamily: FONTS.body }}>
          Showing {auditData.results.length} of {auditData.total} entries
          {totalPages > 1 && ` (page ${page + 1} of ${totalPages})`}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '60px 0' }}>
          <div style={{
            width: 32, height: 32, border: '3px solid #e2e8f0', borderTopColor: '#2563EB',
            borderRadius: '50%', animation: 'spin 0.8s linear infinite',
          }} />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <span style={{ marginLeft: 12, fontSize: 14, color: COLORS.slateLight, fontFamily: FONTS.body }}>
            Loading audit log...
          </span>
        </div>
      )}

      {/* Audit Log Table */}
      {!loading && auditData && (
        <>
          <SectionCard style={{ padding: 0, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, fontFamily: FONTS.body }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: `1px solid ${COLORS.borderLight}` }}>
                  {['Timestamp', 'User', 'Action', 'Entity', 'Entity ID', 'Member'].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: '10px 14px', textAlign: 'left', fontSize: 11, fontWeight: 600,
                        color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.05em',
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {auditData.results.map((entry, idx) => {
                  const isExpanded = expandedRow === entry.id;
                  const badgeColor = getActionBadgeColor(entry.action);
                  return (
                    <>
                      <tr
                        key={entry.id}
                        onClick={() => setExpandedRow(isExpanded ? null : entry.id)}
                        style={{
                          borderBottom: isExpanded ? 'none' : (idx < auditData.results.length - 1 ? `1px solid ${COLORS.borderLight}` : 'none'),
                          transition: 'background 0.1s',
                          cursor: 'pointer',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.background = '#f8fafc')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <td style={{ padding: '10px 14px', color: COLORS.slateLight, fontSize: 12, whiteSpace: 'nowrap' }}>
                          {new Date(entry.timestamp).toLocaleString()}
                        </td>
                        <td style={{ padding: '10px 14px', fontWeight: 500, color: COLORS.navy }}>
                          <div>{entry.performedByName}</div>
                          <div style={{ fontSize: 11, color: COLORS.slateLight }}>{entry.role}</div>
                        </td>
                        <td style={{ padding: '10px 14px' }}>
                          <span
                            style={{
                              display: 'inline-block', padding: '2px 10px', borderRadius: 20,
                              fontSize: 11, fontWeight: 600,
                              background: `${badgeColor}18`,
                              color: badgeColor,
                            }}
                          >
                            {entry.action}
                          </span>
                        </td>
                        <td style={{ padding: '10px 14px', color: COLORS.slate, fontSize: 12 }}>
                          {entry.entity}
                        </td>
                        <td style={{ padding: '10px 14px', color: COLORS.slateLight, fontSize: 12, fontFamily: 'monospace' }}>
                          {entry.entityId ? entry.entityId.slice(0, 12) : '—'}
                        </td>
                        <td style={{ padding: '10px 14px', color: COLORS.slate, fontSize: 12 }}>
                          {entry.memberName || '—'}
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr key={`${entry.id}-detail`} style={{ borderBottom: idx < auditData.results.length - 1 ? `1px solid ${COLORS.borderLight}` : 'none' }}>
                          <td colSpan={6} style={{ padding: '0 14px 14px', background: '#f8fafc' }}>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, paddingTop: 8 }}>
                              <div>
                                <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, marginBottom: 6, textTransform: 'uppercase' }}>
                                  Previous Value
                                </div>
                                <pre
                                  style={{
                                    margin: 0, padding: 12, borderRadius: 8, background: '#fff',
                                    border: `1px solid ${COLORS.border}`, fontSize: 11,
                                    fontFamily: 'monospace', color: COLORS.slate, overflow: 'auto',
                                    maxHeight: 200, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                                  }}
                                >
                                  {entry.previousValue ? JSON.stringify(entry.previousValue, null, 2) : '(none)'}
                                </pre>
                              </div>
                              <div>
                                <div style={{ fontSize: 11, fontWeight: 600, color: COLORS.slateLight, marginBottom: 6, textTransform: 'uppercase' }}>
                                  New Value
                                </div>
                                <pre
                                  style={{
                                    margin: 0, padding: 12, borderRadius: 8, background: '#fff',
                                    border: `1px solid ${COLORS.border}`, fontSize: 11,
                                    fontFamily: 'monospace', color: COLORS.slate, overflow: 'auto',
                                    maxHeight: 200, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
                                  }}
                                >
                                  {entry.newValue ? JSON.stringify(entry.newValue, null, 2) : '(none)'}
                                </pre>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
                {auditData.results.length === 0 && (
                  <tr>
                    <td colSpan={6} style={{ padding: '32px 14px', textAlign: 'center', color: COLORS.slateLight, fontStyle: 'italic' }}>
                      No audit entries found matching the current filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </SectionCard>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, marginTop: 16 }}>
              <button
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                style={{
                  padding: '7px 14px', borderRadius: 8, border: `1px solid ${COLORS.border}`,
                  background: page === 0 ? '#f8fafc' : '#fff', cursor: page === 0 ? 'not-allowed' : 'pointer',
                  fontSize: 12, fontWeight: 600, color: page === 0 ? COLORS.slateLight : COLORS.slate,
                  fontFamily: FONTS.body, opacity: page === 0 ? 0.5 : 1,
                }}
              >
                Previous
              </button>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                let pageNum: number;
                if (totalPages <= 7) {
                  pageNum = i;
                } else if (page < 3) {
                  pageNum = i;
                } else if (page > totalPages - 4) {
                  pageNum = totalPages - 7 + i;
                } else {
                  pageNum = page - 3 + i;
                }
                return (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    style={{
                      width: 32, height: 32, borderRadius: 8,
                      border: pageNum === page ? 'none' : `1px solid ${COLORS.border}`,
                      background: pageNum === page ? '#2563EB' : '#fff',
                      color: pageNum === page ? '#fff' : COLORS.slate,
                      cursor: 'pointer', fontSize: 12, fontWeight: 600, fontFamily: FONTS.body,
                    }}
                  >
                    {pageNum + 1}
                  </button>
                );
              })}
              <button
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                style={{
                  padding: '7px 14px', borderRadius: 8, border: `1px solid ${COLORS.border}`,
                  background: page >= totalPages - 1 ? '#f8fafc' : '#fff',
                  cursor: page >= totalPages - 1 ? 'not-allowed' : 'pointer',
                  fontSize: 12, fontWeight: 600, color: page >= totalPages - 1 ? COLORS.slateLight : COLORS.slate,
                  fontFamily: FONTS.body, opacity: page >= totalPages - 1 ? 0.5 : 1,
                }}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN ADMIN SETTINGS COMPONENT
   ═══════════════════════════════════════════════════════════════ */

type Tab = 'components' | 'navigation' | 'personas' | 'section-access' | 'ai-inventory' | 'users' | 'audit-log';

const TABS: { id: Tab; label: string; icon: IconComp }[] = [
  { id: 'components', label: 'Components', icon: Trophy },
  { id: 'navigation', label: 'Navigation', icon: Layers },
  { id: 'personas', label: 'Personas', icon: UserCog },
  { id: 'section-access', label: 'Section Access', icon: Users },
  { id: 'ai-inventory', label: 'AI Inventory', icon: Cpu },
  { id: 'users', label: 'User Management', icon: KeyRound },
  { id: 'audit-log', label: 'Audit Log', icon: FileText },
];

interface AdminSettingsProps {
  onLogout: () => void;
}

export default function AdminSettings({ onLogout }: AdminSettingsProps) {
  const { resetToDefaults } = useAppConfig();
  const [activeTab, setActiveTab] = useState<Tab>('components');

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        background: COLORS.bg,
        fontFamily: FONTS.body,
      }}
    >
      {/* ── Top Bar ── */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 24px',
          height: 56,
          background: COLORS.white,
          borderBottom: `1px solid ${COLORS.border}`,
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: '#1E293B',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Settings style={{ width: 15, height: 15, color: '#fff' }} />
          </div>
          <span style={{ fontSize: 15, fontWeight: 700, color: '#1E293B', fontFamily: FONTS.head }}>
            CareIntelligence Admin
          </span>
        </div>
        <button
          onClick={onLogout}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '7px 14px',
            borderRadius: 8,
            border: `1px solid ${COLORS.border}`,
            background: COLORS.white,
            cursor: 'pointer',
            fontSize: 12,
            fontWeight: 600,
            color: '#7b8fa0',
            fontFamily: FONTS.body,
            transition: 'all 0.15s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#fde0dc';
            e.currentTarget.style.color = '#e85d4a';
            e.currentTarget.style.borderColor = '#fca5a5';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = COLORS.white;
            e.currentTarget.style.color = '#7b8fa0';
            e.currentTarget.style.borderColor = COLORS.border;
          }}
        >
          <LogOut style={{ width: 13, height: 13 }} />
          Sign Out
        </button>
      </div>

      {/* ── Content Area ── */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '28px 32px',
          maxWidth: 900,
          width: '100%',
          margin: '0 auto',
        }}
      >
        {/* Header */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 24,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: 'linear-gradient(135deg, #2563EB 0%, #3B82F6 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Settings style={{ width: 20, height: 20, color: '#fff' }} />
            </div>
            <div>
              <h1
                style={{
                  fontSize: 22,
                  fontWeight: 800,
                  color: COLORS.navy,
                  fontFamily: FONTS.head,
                  margin: 0,
                }}
              >
                Platform Configuration
              </h1>
              <p style={{ fontSize: 13, color: COLORS.slateLight, margin: 0 }}>
                Manage navigation, quality programs, and persona access
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              if (window.confirm('Reset all settings to defaults? This cannot be undone.')) {
                resetToDefaults();
              }
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '8px 14px',
              borderRadius: 8,
              border: `1px solid ${COLORS.border}`,
              background: COLORS.white,
              cursor: 'pointer',
              fontSize: 12,
              fontWeight: 600,
              color: '#7b8fa0',
              fontFamily: FONTS.body,
              transition: 'all 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#fca5a5';
              e.currentTarget.style.color = '#e85d4a';
              e.currentTarget.style.background = '#fde0dc';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = COLORS.border;
              e.currentTarget.style.color = '#7b8fa0';
              e.currentTarget.style.background = COLORS.white;
            }}
          >
            <RotateCcw style={{ width: 13, height: 13 }} />
            Reset to Defaults
          </button>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: 'flex',
            gap: 4,
            marginBottom: 24,
            background: COLORS.white,
            borderRadius: 12,
            padding: 4,
            border: `1px solid ${COLORS.border}`,
          }}
        >
          {TABS.map((tab) => {
            const TIcon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '10px 16px',
                  borderRadius: 10,
                  border: 'none',
                  background: active ? '#2563EB' : 'transparent',
                  color: active ? '#fff' : '#7b8fa0',
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: active ? 700 : 500,
                  fontFamily: FONTS.body,
                  transition: 'all 0.2s',
                }}
              >
                <TIcon style={{ width: 14, height: 14 }} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {activeTab === 'components' && <QualityProgramsTab />}
        {activeTab === 'navigation' && <NavigationTab />}
        {activeTab === 'personas' && <PersonasTab />}
        {activeTab === 'section-access' && <SectionAccessWithSubTabs />}
        {activeTab === 'ai-inventory' && <AIInventoryTab />}
        {activeTab === 'users' && <UsersTab />}
        {activeTab === 'audit-log' && <AuditLogTab />}
      </div>
    </div>
  );
}
