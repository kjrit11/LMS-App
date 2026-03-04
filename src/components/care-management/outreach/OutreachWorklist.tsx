import { useState, useMemo } from 'react';
import { Phone, Clock, AlertTriangle, ChevronRight, Filter, ArrowUpDown } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { CM_DEMO_PATIENTS } from '@/config/cmPatients';
import type { CMDemoPatient } from '@/config/cmPatients';
import { getFullName, getInitials } from '@/config/cmPatients';
import { TIER_COLORS } from '@/config/clinicalConstants';

/* ═══════════════════════════════════════════════════════════════
   OUTREACH PRIORITY WORKLIST
   Displays CM_DEMO_PATIENTS sorted by urgency score with filter pills
   ═══════════════════════════════════════════════════════════════ */

const TYPE_COLORS: Record<string, { bg: string; text: string }> = {
  'Post-Discharge TCC':     { bg: '#fde0dc', text: '#c43a2e' },
  'CHF Remote Monitoring':  { bg: '#e0e1f5', text: '#151744' },
  'Medication Management':  { bg: '#fdf0cc', text: '#c08a20' },
  'Complex Case Review':    { bg: '#ede9fe', text: '#6C2BD9' },
  'Preventive Outreach':    { bg: '#d0f0ed', text: '#086e62' },
  'Default':                { bg: '#eef2f5', text: '#7b8fa0' },
};

const CHANNEL_ICON: Record<string, string> = {
  Phone: '📞', SMS: '💬', Video: '📹', 'In-Person': '🏥', Portal: '🖥️', Mail: '✉️',
};

function UrgencyBar({ score }: { score: number }) {
  const color = score >= 80 ? COLORS.rose : score >= 60 ? COLORS.amber : COLORS.emerald;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 6, borderRadius: 3, background: '#eef2f5', overflow: 'hidden' }}>
        <div style={{ width: `${score}%`, height: '100%', background: color, borderRadius: 3, transition: 'width 0.3s' }} />
      </div>
      <span style={{ fontSize: 13, fontWeight: 800, color, fontFamily: FONTS.head, minWidth: 28, textAlign: 'right' }}>
        {score}
      </span>
    </div>
  );
}

function AttemptsIndicator({ attempts, maxAttempts }: { attempts: number; maxAttempts: number }) {
  return (
    <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
      {Array.from({ length: maxAttempts }, (_, i) => (
        <div
          key={i}
          style={{
            width: 10, height: 10, borderRadius: 5,
            background: i < attempts ? COLORS.amber : '#eef2f5',
            border: `1px solid ${i < attempts ? '#92400e' : COLORS.border}`,
          }}
        />
      ))}
      <span style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body, marginLeft: 2 }}>
        {attempts}/{maxAttempts}
      </span>
    </div>
  );
}

type SortKey = 'urgency' | 'due' | 'attempts' | 'tier';
type FilterType = 'all' | 'critical' | 'pending-call' | 'tcc' | 'voicemail';

interface OutreachWorklistProps {
  onSelectPatient: (patient: CMDemoPatient) => void;
}

export function OutreachWorklist({ onSelectPatient }: OutreachWorklistProps) {
  const [sortKey, setSortKey] = useState<SortKey>('urgency');
  const [filterType, setFilterType] = useState<FilterType>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const FILTER_PILLS: { key: FilterType; label: string; count: number }[] = [
    { key: 'all',          label: 'All Patients',    count: CM_DEMO_PATIENTS.length },
    { key: 'critical',     label: '🚨 Critical',     count: CM_DEMO_PATIENTS.filter(p => p.outreachContext.urgencyScore >= 80).length },
    { key: 'pending-call', label: '📞 Pending Call', count: CM_DEMO_PATIENTS.filter(p => p.outreachContext.attempts < p.outreachContext.maxAttempts).length },
    { key: 'tcc',          label: '🏥 Post-Discharge', count: CM_DEMO_PATIENTS.filter(p => p.outreachContext.outreachType === 'Post-Discharge TCC').length },
    { key: 'voicemail',    label: '📬 Left Voicemail', count: CM_DEMO_PATIENTS.filter(p => p.outreachContext.lastOutcome === 'Left Voicemail').length },
  ];

  const filtered = useMemo(() => {
    let list = [...CM_DEMO_PATIENTS];

    // Text search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter(p =>
        getFullName(p).toLowerCase().includes(q) ||
        p.demographics.memberId.toLowerCase().includes(q) ||
        p.outreachContext.outreachType.toLowerCase().includes(q)
      );
    }

    // Filter pills
    switch (filterType) {
      case 'critical':     list = list.filter(p => p.outreachContext.urgencyScore >= 80); break;
      case 'pending-call': list = list.filter(p => p.outreachContext.attempts < p.outreachContext.maxAttempts); break;
      case 'tcc':          list = list.filter(p => p.outreachContext.outreachType === 'Post-Discharge TCC'); break;
      case 'voicemail':    list = list.filter(p => p.outreachContext.lastOutcome === 'Left Voicemail'); break;
    }

    // Sort
    switch (sortKey) {
      case 'urgency':  list.sort((a, b) => b.outreachContext.urgencyScore - a.outreachContext.urgencyScore); break;
      case 'due':      list.sort((a, b) => a.outreachContext.dueDate.localeCompare(b.outreachContext.dueDate)); break;
      case 'attempts': list.sort((a, b) => a.outreachContext.attempts - b.outreachContext.attempts); break;
      case 'tier':     list.sort((a, b) => a.riskProfile.tier.localeCompare(b.riskProfile.tier)); break;
    }

    return list;
  }, [filterType, sortKey, searchQuery]);

  return (
    <div>
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search patients by name or ID..."
            style={{
              width: '100%', padding: '8px 12px', fontSize: 13, fontFamily: FONTS.body,
              border: `1px solid ${COLORS.border}`, borderRadius: 8, color: COLORS.navy,
              background: COLORS.white, boxSizing: 'border-box', outline: 'none',
            }}
          />
        </div>

        {/* Sort control */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <ArrowUpDown style={{ width: 14, height: 14, color: COLORS.slateLight }} />
          <span style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body }}>Sort:</span>
          {(['urgency', 'due', 'attempts', 'tier'] as SortKey[]).map(key => (
            <button
              key={key}
              onClick={() => setSortKey(key)}
              style={{
                padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600,
                fontFamily: FONTS.body, cursor: 'pointer', border: 'none',
                background: sortKey === key ? COLORS.navy : '#eef2f5',
                color: sortKey === key ? COLORS.white : COLORS.slateLight,
              }}
            >
              {key === 'urgency' ? 'Urgency' : key === 'due' ? 'Due Date' : key === 'attempts' ? 'Attempts' : 'Tier'}
            </button>
          ))}
        </div>
      </div>

      {/* Filter pills */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        <Filter style={{ width: 16, height: 16, color: COLORS.slateLight, marginTop: 4, flexShrink: 0 }} />
        {FILTER_PILLS.map(pill => (
          <button
            key={pill.key}
            onClick={() => setFilterType(pill.key)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 12px',
              borderRadius: 20, fontSize: 12, fontWeight: 600, fontFamily: FONTS.body,
              cursor: 'pointer', border: `1px solid ${filterType === pill.key ? COLORS.navy : COLORS.border}`,
              background: filterType === pill.key ? COLORS.navy : COLORS.white,
              color: filterType === pill.key ? COLORS.white : COLORS.slate,
            }}
          >
            {pill.label}
            <span style={{
              padding: '1px 6px', borderRadius: 10, fontSize: 10, fontWeight: 700,
              background: filterType === pill.key ? 'rgba(255,255,255,0.2)' : '#eef2f5',
              color: filterType === pill.key ? COLORS.white : COLORS.slateLight,
            }}>
              {pill.count}
            </span>
          </button>
        ))}
      </div>

      {/* Results count */}
      <div style={{ fontSize: 12, color: COLORS.slateLight, fontFamily: FONTS.body, marginBottom: 10 }}>
        Showing <strong style={{ color: COLORS.navy }}>{filtered.length}</strong> of {CM_DEMO_PATIENTS.length} patients · Sorted by {sortKey}
      </div>

      {/* Patient list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.map((patient, idx) => {
          const ctx = patient.outreachContext;
          const tierCfg = TIER_COLORS[patient.riskProfile.tier] ?? { bg: '#eef2f5', text: '#7b8fa0', label: patient.riskProfile.tier };
          const typeCfg = TYPE_COLORS[ctx.outreachType] ?? TYPE_COLORS['Default'];
          const isUrgent = ctx.urgencyScore >= 80;
          const chanIcon = CHANNEL_ICON[ctx.preferredChannel] ?? '📞';

          return (
            <div
              key={patient.id}
              onClick={() => onSelectPatient(patient)}
              style={{
                background: COLORS.white,
                border: `1px solid ${isUrgent ? '#fca5a5' : COLORS.border}`,
                borderLeft: `4px solid ${isUrgent ? COLORS.rose : ctx.urgencyScore >= 60 ? COLORS.amber : COLORS.emerald}`,
                borderRadius: 10, padding: '14px 16px',
                cursor: 'pointer', transition: 'all 0.15s',
                display: 'grid',
                gridTemplateColumns: 'auto 1fr auto auto auto',
                gap: '0 16px', alignItems: 'center',
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'none'; }}
            >
              {/* Rank number */}
              <div style={{
                width: 28, height: 28, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: isUrgent ? '#fde0dc' : '#eef2f5', fontSize: 12, fontWeight: 800,
                color: isUrgent ? COLORS.rose : COLORS.slateLight, fontFamily: FONTS.head, flexShrink: 0,
              }}>
                {idx + 1}
              </div>

              {/* Patient info column */}
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                  {/* Avatar */}
                  <div style={{
                    width: 32, height: 32, borderRadius: 16,
                    background: COLORS.navy, color: COLORS.white,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 11, fontWeight: 700, fontFamily: FONTS.head, flexShrink: 0,
                  }}>
                    {getInitials(patient)}
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
                      {getFullName(patient)}
                      {isUrgent && <AlertTriangle style={{ width: 13, height: 13, color: COLORS.rose, marginLeft: 6, display: 'inline', verticalAlign: 'middle' }} />}
                    </div>
                    <div style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: 'monospace' }}>{patient.demographics.memberId}</div>
                  </div>
                  <span style={{ padding: '1px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700, background: tierCfg.bg, color: tierCfg.text, whiteSpace: 'nowrap' }}>
                    {patient.riskProfile.tier}
                  </span>
                  <span style={{ padding: '1px 8px', borderRadius: 20, fontSize: 10, fontWeight: 700, background: typeCfg.bg, color: typeCfg.text, whiteSpace: 'nowrap' }}>
                    {ctx.outreachType}
                  </span>
                </div>

                {/* Sub-row: attempts, channel, last outcome */}
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
                  <AttemptsIndicator attempts={ctx.attempts} maxAttempts={ctx.maxAttempts} />
                  <span style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body, display: 'flex', alignItems: 'center', gap: 3 }}>
                    {chanIcon} {ctx.preferredChannel}
                  </span>
                  {ctx.lastOutcome && (
                    <span style={{ fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body }}>
                      Last: <strong style={{ color: COLORS.slate }}>{ctx.lastOutcome}</strong>
                    </span>
                  )}
                  {ctx.lastAttempt && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11, color: COLORS.slateLight, fontFamily: FONTS.body }}>
                      <Clock style={{ width: 11, height: 11 }} />
                      {ctx.lastAttempt}
                    </span>
                  )}
                </div>
              </div>

              {/* Urgency bar column */}
              <div style={{ minWidth: 120 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4, fontFamily: FONTS.body }}>
                  Urgency
                </div>
                <UrgencyBar score={ctx.urgencyScore} />
              </div>

              {/* Due date */}
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 4, fontFamily: FONTS.body }}>
                  Due
                </div>
                <div style={{ fontSize: 12, fontFamily: 'monospace', color: COLORS.navy, fontWeight: 600 }}>
                  {ctx.dueDate}
                </div>
              </div>

              {/* Start call CTA */}
              <button
                onClick={e => { e.stopPropagation(); onSelectPatient(patient); }}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 14px',
                  borderRadius: 8, border: 'none', flexShrink: 0,
                  background: isUrgent ? COLORS.rose : COLORS.primary,
                  color: COLORS.white, fontSize: 12, fontWeight: 700,
                  cursor: 'pointer', fontFamily: FONTS.body,
                }}
              >
                <Phone style={{ width: 13, height: 13 }} />
                Start Call
                <ChevronRight style={{ width: 12, height: 12 }} />
              </button>
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: COLORS.slateLight, fontFamily: FONTS.body, fontSize: 14 }}>
            No patients match the current filters.
          </div>
        )}
      </div>
    </div>
  );
}
