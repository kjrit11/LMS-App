import { useState, useMemo } from 'react';
import {
  FileText, Phone, Users, ClipboardCheck, Calendar,
  Clock, Plus, Link2, PenLine, ArrowLeft,
  AlertTriangle, LogOut,
} from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { useCMData } from '@/context/CareManagementDataContext';
import { useToast } from '@/context/ToastContext';
import { CMPatientList, CMPatientHeader } from './shared/CMPatientList';
import type { PatientRow, PatientListColumn } from './shared/CMPatientList';
import type { CMDocumentationNote } from '@/types';
import KpiCard from '@/components/KpiCard';
import { ChartCard, RenderChart } from '@/components/ChartCard';
import { getDocumentationCharts } from '@/config/cmChartData';
import NoteEditor from './documentation/NoteEditor';

/* ═══════════════════════════════════════════════════════════════
   NOTE TYPE CONFIG
   ═══════════════════════════════════════════════════════════════ */
const NOTE_TYPE_CFG: Record<string, { icon: typeof FileText; color: string; bg: string }> = {
  'Progress Note':          { icon: FileText,       color: '#151744', bg: '#EFF6FF' },
  'Phone Note':             { icon: Phone,          color: '#086e62', bg: '#d0f0ed' },
  'Care Coordination Note': { icon: Users,          color: '#1D4ED8', bg: '#EFF6FF' },
  'Assessment Summary':     { icon: ClipboardCheck, color: '#c08a20', bg: '#fdf0cc' },
  'Crisis Intervention':    { icon: AlertTriangle,  color: '#c43a2e', bg: '#fde0dc' },
  'CM Discharge':           { icon: LogOut,         color: '#7b8fa0', bg: '#eef2f5' },
};

type NoteFilterType = 'All' | CMDocumentationNote['noteType'];
const FILTER_TABS: NoteFilterType[] = ['All', 'Progress Note', 'Phone Note', 'Care Coordination Note', 'Assessment Summary', 'Crisis Intervention', 'CM Discharge'];

/* ═══════════════════════════════════════════════════════════════
   DOCUMENTATION — dashboard / drill / detail
   ═══════════════════════════════════════════════════════════════ */
export default function Documentation({
  onSelectPatient,
}: {
  onSelectPatient?: (memberId: string) => void;
}) {
  const { state, dispatch } = useCMData();
  const { addToast } = useToast();

  const [viewMode, setViewMode] = useState<'dashboard' | 'drill' | 'detail'>('dashboard');
  const [drillFilter, setDrillFilter] = useState<string | null>(null);
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [noteFilter, setNoteFilter] = useState<NoteFilterType>('All');
  const [showAddModal, setShowAddModal] = useState(false);

  /* Date range filter state */
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  /* ---------- aggregate KPI values ---------- */
  const allNotes = useMemo(() => state.patients.flatMap(d => d.documentation), [state.patients]);
  const totalNotes = allNotes.length;
  const notesThisWeek = useMemo(() => allNotes.filter(n => n.date >= '2026-02-19').length, [allNotes]);
  const progressNotes = useMemo(() => allNotes.filter(n => n.noteType === 'Progress Note').length, [allNotes]);
  const phoneNotes = useMemo(() => allNotes.filter(n => n.noteType === 'Phone Note').length, [allNotes]);

  /* ---------- charts ---------- */
  const { chart1, chart2 } = useMemo(() => getDocumentationCharts(), []);

  /* ---------- patient rows for drill list ---------- */
  const rows: PatientRow[] = useMemo(() =>
    state.patients.map(d => {
      const total = d.documentation.length;
      const lastDate = d.documentation.length > 0 ? d.documentation[0].date : '--';
      const progress = d.documentation.filter(n => n.noteType === 'Progress Note').length;
      const phone = d.documentation.filter(n => n.noteType === 'Phone Note').length;
      return {
        patient: d.patient,
        stats: { total, lastDate, progress, phone },
      };
    }),
  [state.patients]);

  const drillColumns: PatientListColumn[] = [
    { label: 'Total Notes', key: 'total' },
    { label: 'Last Note Date', key: 'lastDate' },
    { label: 'Progress Notes', key: 'progress' },
    { label: 'Phone Notes', key: 'phone' },
  ];

  /* ---------- filtered rows for drill ---------- */
  const filteredRows = useMemo(() => {
    if (!drillFilter) return rows;
    if (drillFilter === 'all') return rows;
    if (drillFilter === 'this-week') {
      return rows.filter(r => {
        const cm = state.patients.find(d => d.patient.id === r.patient.id);
        return cm?.documentation.some(n => n.date >= '2026-02-19');
      });
    }
    if (drillFilter === 'progress') {
      return rows.filter(r => {
        const cm = state.patients.find(d => d.patient.id === r.patient.id);
        return cm?.documentation.some(n => n.noteType === 'Progress Note');
      });
    }
    if (drillFilter === 'phone') {
      return rows.filter(r => {
        const cm = state.patients.find(d => d.patient.id === r.patient.id);
        return cm?.documentation.some(n => n.noteType === 'Phone Note');
      });
    }
    return rows;
  }, [rows, drillFilter, state.patients]);

  const drillLabels: Record<string, string> = {
    'all': 'All Patients',
    'this-week': 'Notes This Week',
    'progress': 'Progress Notes',
    'phone': 'Phone Notes',
  };

  const memberCounts = useMemo(() => ({
    all: rows.filter(r => Number(r.stats.total) > 0).length,
    thisWeek: rows.filter(r => {
      const cm = state.patients.find(d => d.patient.id === r.patient.id);
      return Boolean(cm?.documentation.some(n => n.date >= '2026-02-19'));
    }).length,
    progress: rows.filter(r => Number(r.stats.progress) > 0).length,
    phone: rows.filter(r => Number(r.stats.phone) > 0).length,
  }), [rows, state.patients]);

  /* ---------- detail-view data ---------- */
  const detail = useMemo(() => {
    if (!selectedPatientId) return null;
    return state.patients.find(d => d.patient.id === selectedPatientId) ?? null;
  }, [selectedPatientId, state.patients]);

  const filteredNotes = useMemo(() => {
    if (!detail) return [];
    let notes = [...detail.documentation].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    if (noteFilter !== 'All') {
      notes = notes.filter(n => n.noteType === noteFilter);
    }
    /* Date range filtering */
    if (dateFrom) {
      notes = notes.filter(n => n.date >= dateFrom);
    }
    if (dateTo) {
      notes = notes.filter(n => n.date <= dateTo);
    }
    return notes;
  }, [detail, noteFilter, dateFrom, dateTo]);

  const handleDrillSelect = (id: string) => {
    setSelectedPatientId(id);
    setNoteFilter('All');
    setDateFrom('');
    setDateTo('');
    setViewMode('detail');
    onSelectPatient?.(id);
  };

  /* ---------- NoteEditor save handler ---------- */
  const handleNoteSave = (noteData: { noteType: string; template: string; content: string; sections: Record<string, string> }) => {
    if (!selectedPatientId) return;
    const newNote: CMDocumentationNote = {
      id: `note-${Date.now()}`,
      memberId: selectedPatientId,
      noteType: noteData.noteType as CMDocumentationNote['noteType'],
      date: new Date().toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }),
      author: 'D. Reyes',
      authorRole: 'RN, CCM',
      content: noteData.content,
      linkedEntityType: '',
      linkedEntityId: '',
    };
    dispatch({ type: 'ADD_NOTE', memberId: selectedPatientId, note: newNote });
    addToast('Note saved successfully');
    setShowAddModal(false);
  };

  /* ═══════════════════════════════════════════════════════════════
     DETAIL VIEW
     ═══════════════════════════════════════════════════════════════ */
  if (viewMode === 'detail' && detail) {
    /* Build patient data for NoteEditor auto-populate */
    const patientDataForEditor = {
      conditions: detail.patient.conditions.map(c => c.name),
      medications: detail.patient.medications?.map(m => `${m.name} ${m.dose}`),
      riskLevel: detail.patient.riskLevel,
      pcp: detail.patient.pcp,
      recentVisits: detail.transitions.map(t => `${t.transitionType} — ${t.facility} (${t.dischargeDate})`),
    };

    return (
      <div style={{ fontFamily: FONTS.body }}>
        <CMPatientHeader patient={detail.patient} onBack={() => { setSelectedPatientId(null); setNoteFilter('All'); setDateFrom(''); setDateTo(''); setViewMode('drill'); }} />

        {/* Date range filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.slateLight, textTransform: 'uppercase', letterSpacing: '0.3px' }}>Date Range:</span>
          <input
            type="date"
            value={dateFrom}
            onChange={e => setDateFrom(e.target.value)}
            style={{
              padding: '4px 8px', borderRadius: 6, border: `1px solid ${COLORS.border}`,
              fontSize: 11, fontFamily: FONTS.body, color: COLORS.slate, background: COLORS.white, outline: 'none',
            }}
          />
          <span style={{ fontSize: 11, color: COLORS.slateLight }}>to</span>
          <input
            type="date"
            value={dateTo}
            onChange={e => setDateTo(e.target.value)}
            style={{
              padding: '4px 8px', borderRadius: 6, border: `1px solid ${COLORS.border}`,
              fontSize: 11, fontFamily: FONTS.body, color: COLORS.slate, background: COLORS.white, outline: 'none',
            }}
          />
          {(dateFrom || dateTo) && (
            <button
              onClick={() => { setDateFrom(''); setDateTo(''); }}
              style={{
                padding: '3px 8px', borderRadius: 6, border: `1px solid ${COLORS.border}`,
                background: COLORS.white, color: COLORS.slateLight, fontSize: 11, fontWeight: 600,
                cursor: 'pointer', fontFamily: FONTS.body,
              }}
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter tabs + Add Note */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {FILTER_TABS.map(tab => {
              const isActive = noteFilter === tab;
              return (
                <button
                  key={tab}
                  onClick={() => setNoteFilter(tab)}
                  style={{
                    padding: '5px 12px', borderRadius: 20, border: `1px solid ${isActive ? COLORS.blue : COLORS.border}`,
                    background: isActive ? COLORS.blue : COLORS.white,
                    color: isActive ? COLORS.white : COLORS.slate,
                    fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: FONTS.body,
                    transition: 'all 0.15s',
                  }}
                >
                  {tab}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 4,
              padding: '5px 12px', borderRadius: 6, border: `1px solid ${COLORS.blue}`,
              background: COLORS.blue, color: COLORS.white, fontSize: 11, fontWeight: 600,
              cursor: 'pointer', fontFamily: FONTS.body,
            }}
          >
            <Plus style={{ width: 12, height: 12 }} /> Add Note
          </button>
        </div>

        {/* Notes count */}
        <div style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 600, marginBottom: 10 }}>
          {filteredNotes.length} note{filteredNotes.length !== 1 ? 's' : ''}
        </div>

        {/* Notes timeline */}
        {filteredNotes.length === 0 && (
          <div style={{ padding: 32, textAlign: 'center', color: COLORS.slateLight, fontSize: 13 }}>
            No notes match the selected filter.
          </div>
        )}

        <div style={{ position: 'relative', paddingLeft: 20 }}>
          {/* Vertical timeline line */}
          {filteredNotes.length > 1 && (
            <div style={{ position: 'absolute', left: 6, top: 8, bottom: 8, width: 2, background: COLORS.border }} />
          )}

          {filteredNotes.map((note, idx) => {
            const cfg = NOTE_TYPE_CFG[note.noteType] || NOTE_TYPE_CFG['Progress Note'];
            const NoteIcon = cfg.icon;

            return (
              <div key={note.id} style={{ position: 'relative', marginBottom: idx < filteredNotes.length - 1 ? 12 : 0 }}>
                {/* Timeline dot */}
                <div style={{
                  position: 'absolute', left: -16, top: 14, width: 10, height: 10,
                  borderRadius: 5, background: cfg.color, border: `2px solid ${COLORS.white}`,
                  boxShadow: `0 0 0 2px ${cfg.color}33`,
                }} />

                {/* Note card */}
                <div style={{ background: COLORS.white, borderRadius: 10, border: `1px solid ${COLORS.border}`, overflow: 'hidden' }}>
                  {/* Header */}
                  <div style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', borderBottom: `1px solid ${COLORS.borderLight}` }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Calendar style={{ width: 10, height: 10, color: COLORS.slateLight }} />
                      <span style={{ fontSize: 11, fontWeight: 700, color: COLORS.navy }}>{note.date}</span>
                    </div>
                    <span style={{ fontSize: 11, color: COLORS.slateLight, fontWeight: 500 }}>
                      {note.author}, {note.authorRole}
                    </span>
                    <div style={{ flex: 1 }} />
                    {/* Edit button (non-functional demo) */}
                    <button
                      title="Edit note"
                      style={{
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        width: 24, height: 24, borderRadius: 6, border: `1px solid ${COLORS.border}`,
                        background: COLORS.white, cursor: 'pointer', padding: 0,
                      }}
                    >
                      <PenLine style={{ width: 11, height: 11, color: COLORS.slateLight }} />
                    </button>
                    <NoteTypeBadge noteType={note.noteType} icon={NoteIcon} color={cfg.color} bg={cfg.bg} />
                  </div>

                  {/* Body */}
                  <div style={{ padding: '10px 14px' }}>
                    <div style={{ fontSize: 12, color: COLORS.slate, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                      {note.content}
                    </div>
                  </div>

                  {/* Linked entity indicator */}
                  {note.linkedEntityType && (
                    <div style={{
                      padding: '6px 14px', borderTop: `1px solid ${COLORS.borderLight}`,
                      display: 'flex', alignItems: 'center', gap: 5,
                    }}>
                      <Link2 style={{ width: 10, height: 10, color: COLORS.blue }} />
                      <span style={{ fontSize: 11, fontWeight: 600, color: COLORS.blue }}>
                        Linked to {note.linkedEntityType}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* NoteEditor Modal */}
        {showAddModal && selectedPatientId && (
          <NoteEditor
            memberId={selectedPatientId}
            patientData={patientDataForEditor}
            onSave={handleNoteSave}
            onClose={() => setShowAddModal(false)}
          />
        )}
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════════
     DRILL VIEW
     ═══════════════════════════════════════════════════════════════ */
  if (viewMode === 'drill' && drillFilter) {
    return (
      <div style={{ fontFamily: FONTS.body }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
          <button
            onClick={() => { setViewMode('dashboard'); setDrillFilter(null); }}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              padding: '6px 14px', borderRadius: 8, border: `1px solid ${COLORS.border}`,
              background: COLORS.white, color: COLORS.navy, fontSize: 13, fontWeight: 600,
              cursor: 'pointer', fontFamily: FONTS.body,
            }}
          >
            <ArrowLeft style={{ width: 14, height: 14 }} /> Back
          </button>
          <span style={{ fontSize: 14, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>
            Showing: {drillLabels[drillFilter] ?? drillFilter}
          </span>
          <span style={{ fontSize: 12, color: COLORS.slateLight }}>{filteredRows.length} patients</span>
        </div>
        <CMPatientList
          data={filteredRows}
          columns={drillColumns}
          kpis={[]}
          onSelect={handleDrillSelect}
        />
      </div>
    );
  }

  /* ═══════════════════════════════════════════════════════════════
     DASHBOARD VIEW
     ═══════════════════════════════════════════════════════════════ */
  return (
    <div style={{ fontFamily: FONTS.body }}>
      {/* KPI grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginBottom: 24 }}>
        <KpiCard
          label="Members with Notes"
          value={String(memberCounts.all)}
          prev="412"
          icon={FileText}
          trend="up"
          suffix=""
          color={COLORS.blue}
          delay={0}
          onClick={() => { setDrillFilter('all'); setViewMode('drill'); }}
        />
        <KpiCard
          label="Members This Week"
          value={String(memberCounts.thisWeek)}
          prev="38"
          icon={Clock}
          trend="up"
          suffix=""
          color={COLORS.emerald}
          delay={100}
          onClick={() => { setDrillFilter('this-week'); setViewMode('drill'); }}
        />
        <KpiCard
          label="Members with Progress Notes"
          value={String(memberCounts.progress)}
          prev="156"
          icon={PenLine}
          trend="up"
          suffix=""
          color="#151744"
          delay={200}
          onClick={() => { setDrillFilter('progress'); setViewMode('drill'); }}
        />
        <KpiCard
          label="Members with Phone Notes"
          value={String(memberCounts.phone)}
          prev="89"
          icon={Phone}
          trend="up"
          suffix=""
          color="#086e62"
          delay={300}
          onClick={() => { setDrillFilter('phone'); setViewMode('drill'); }}
        />
      </div>

      {/* Charts grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 }}>
        <ChartCard title={chart1.title} delay={300}>
          <RenderChart chart={chart1} />
        </ChartCard>
        <ChartCard title={chart2.title} delay={400}>
          <RenderChart chart={chart2} />
        </ChartCard>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SUB-COMPONENTS
   ═══════════════════════════════════════════════════════════════ */
function NoteTypeBadge({ noteType, icon: Icon, color, bg }: { noteType: string; icon: typeof FileText; color: string; bg: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 10px', borderRadius: 20, background: bg, fontSize: 11, fontWeight: 700, color, fontFamily: FONTS.body, whiteSpace: 'nowrap' }}>
      <Icon style={{ width: 10, height: 10 }} />
      {noteType}
    </span>
  );
}
