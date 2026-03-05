import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Shield, Users, FileText, RefreshCw, CheckCircle, XCircle, Download } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { adminService } from '@/services/adminService';
import type { UserProfile } from '@/services/authService';
import type { AuditEntry, AuditFilters } from '@/services/adminService';

interface AdminPanelProps {
  onBack: () => void;
}

const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
  admin: { bg: '#dbeafe', text: '#1d4ed8' },
  care_coordinator: { bg: '#dcfce7', text: '#15803d' },
  manager: { bg: '#fef9c3', text: '#a16207' },
};

function RoleBadge({ role }: { role: string }) {
  const colors = ROLE_COLORS[role] ?? { bg: '#f1f5f9', text: '#475569' };
  return (
    <span style={{
      display: 'inline-block',
      padding: '2px 10px',
      borderRadius: 20,
      fontSize: 11,
      fontWeight: 600,
      background: colors.bg,
      color: colors.text,
      textTransform: 'capitalize',
      letterSpacing: '0.3px',
    }}>
      {role.replace('_', ' ')}
    </span>
  );
}

/* ─── Users Tab ────────────────────────────────────────────── */
function UsersTab() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await adminService.listUsers();
      setUsers(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleActive = async (user: UserProfile) => {
    setActionLoading(user.id);
    try {
      if (user.isActive) {
        await adminService.deactivateUser(user.id);
      } else {
        await adminService.reactivateUser(user.id);
      }
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>User Management</div>
          <div style={{ fontSize: 13, color: COLORS.slateLight, marginTop: 2 }}>{users.length} users total</div>
        </div>
        <button onClick={load} style={iconBtnStyle}>
          <RefreshCw size={15} />
        </button>
      </div>

      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              {['Name', 'Email', 'Role', 'Status', 'Created', 'Actions'].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((user, i) => (
              <tr key={user.id} style={{ borderBottom: i < users.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                <td style={tdStyle}>
                  <div style={{ fontWeight: 600, color: COLORS.navy, fontSize: 14 }}>{user.displayName}</div>
                </td>
                <td style={tdStyle}>
                  <div style={{ fontSize: 13, color: COLORS.slate }}>{user.email}</div>
                </td>
                <td style={tdStyle}>
                  <RoleBadge role={user.role} />
                </td>
                <td style={tdStyle}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    {user.isActive ? (
                      <CheckCircle size={14} color="#16a34a" />
                    ) : (
                      <XCircle size={14} color="#dc2626" />
                    )}
                    <span style={{ fontSize: 13, color: user.isActive ? '#16a34a' : '#dc2626', fontWeight: 500 }}>
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </td>
                <td style={tdStyle}>
                  <div style={{ fontSize: 12, color: COLORS.slateLight }}>
                    {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}
                  </div>
                </td>
                <td style={tdStyle}>
                  <button
                    onClick={() => toggleActive(user)}
                    disabled={actionLoading === user.id}
                    style={{
                      padding: '5px 14px',
                      borderRadius: 6,
                      border: `1px solid ${user.isActive ? '#fca5a5' : '#86efac'}`,
                      background: user.isActive ? '#fef2f2' : '#f0fdf4',
                      color: user.isActive ? '#dc2626' : '#16a34a',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: actionLoading === user.id ? 'not-allowed' : 'pointer',
                      opacity: actionLoading === user.id ? 0.5 : 1,
                      fontFamily: FONTS.body,
                    }}
                  >
                    {user.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─── Audit Log Tab ────────────────────────────────────────── */
const ACTION_COLORS: Record<string, { bg: string; text: string }> = {
  USER_LOGIN: { bg: '#dbeafe', text: '#1d4ed8' },
  USER_LOGOUT: { bg: '#f1f5f9', text: '#475569' },
  USER_REGISTERED: { bg: '#dcfce7', text: '#15803d' },
  CREATE_PATIENT: { bg: '#dcfce7', text: '#15803d' },
  UPDATE_PATIENT: { bg: '#fef9c3', text: '#a16207' },
  DELETE_PATIENT: { bg: '#fee2e2', text: '#dc2626' },
  CREATE_CAREPLAN: { bg: '#dcfce7', text: '#15803d' },
  UPDATE_CAREPLAN: { bg: '#fef9c3', text: '#a16207' },
};

function AuditTab() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState<AuditFilters>({ limit: 50 });
  const [total, setTotal] = useState(0);
  const [exporting, setExporting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await adminService.getAuditLog(filters);
      setEntries(result.results);
      setTotal(result.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load audit log');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const blob = await adminService.exportAuditCsv(filters);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `audit-log-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setExporting(false);
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>Audit Log</div>
          <div style={{ fontSize: 13, color: COLORS.slateLight, marginTop: 2 }}>{total} entries total</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={load} style={iconBtnStyle}><RefreshCw size={15} /></button>
          <button
            onClick={handleExport}
            disabled={exporting}
            style={{ ...iconBtnStyle, gap: 6, padding: '7px 14px', fontSize: 13, fontWeight: 600 }}
          >
            <Download size={14} />
            {exporting ? 'Exporting...' : 'Export CSV'}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <input
          type="date"
          placeholder="Start date"
          onChange={e => setFilters(f => ({ ...f, startDate: e.target.value || undefined, offset: 0 }))}
          style={filterInputStyle}
        />
        <input
          type="date"
          placeholder="End date"
          onChange={e => setFilters(f => ({ ...f, endDate: e.target.value || undefined, offset: 0 }))}
          style={filterInputStyle}
        />
        <input
          placeholder="Filter by user email..."
          onChange={e => setFilters(f => ({ ...f, performedBy: e.target.value || undefined, offset: 0 }))}
          style={{ ...filterInputStyle, minWidth: 200 }}
        />
        <input
          placeholder="Filter by action..."
          onChange={e => setFilters(f => ({ ...f, action: e.target.value || undefined, offset: 0 }))}
          style={filterInputStyle}
        />
      </div>

      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              {['Timestamp', 'User', 'Action', 'Entity', 'Member'].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '40px', color: COLORS.slateLight, fontSize: 14 }}>
                  No audit entries found
                </td>
              </tr>
            ) : entries.map((entry, i) => {
              const actionColor = ACTION_COLORS[entry.action] ?? { bg: '#f1f5f9', text: '#475569' };
              return (
                <tr key={entry.id} style={{ borderBottom: i < entries.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                  <td style={tdStyle}>
                    <div style={{ fontSize: 12, color: COLORS.slateLight }}>
                      {new Date(entry.timestamp).toLocaleString()}
                    </div>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ fontSize: 13, color: COLORS.navy, fontWeight: 500 }}>{entry.performedByName || entry.performedBy}</div>
                    <div style={{ fontSize: 11, color: COLORS.slateLight }}>{entry.performedBy}</div>
                  </td>
                  <td style={tdStyle}>
                    <span style={{
                      display: 'inline-block',
                      padding: '2px 8px',
                      borderRadius: 20,
                      fontSize: 11,
                      fontWeight: 600,
                      background: actionColor.bg,
                      color: actionColor.text,
                    }}>
                      {entry.action}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ fontSize: 13, color: COLORS.slate }}>{entry.entity}</div>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ fontSize: 13, color: COLORS.slate }}>{entry.memberName || entry.memberId || '—'}</div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {total > (filters.limit ?? 50) && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
          <button
            disabled={!filters.offset}
            onClick={() => setFilters(f => ({ ...f, offset: Math.max(0, (f.offset ?? 0) - (f.limit ?? 50)) }))}
            style={{ ...iconBtnStyle, opacity: !filters.offset ? 0.4 : 1 }}
          >
            Previous
          </button>
          <span style={{ fontSize: 13, color: COLORS.slateLight, padding: '8px 12px' }}>
            {(filters.offset ?? 0) + 1}–{Math.min((filters.offset ?? 0) + (filters.limit ?? 50), total)} of {total}
          </span>
          <button
            disabled={(filters.offset ?? 0) + (filters.limit ?? 50) >= total}
            onClick={() => setFilters(f => ({ ...f, offset: (f.offset ?? 0) + (f.limit ?? 50) }))}
            style={{ ...iconBtnStyle, opacity: (filters.offset ?? 0) + (filters.limit ?? 50) >= total ? 0.4 : 1 }}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}

/* ─── Shared helpers ───────────────────────────────────────── */
function LoadingState() {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: COLORS.slateLight }}>
      <div style={{
        width: 32, height: 32, border: '3px solid #e2e8f0', borderTopColor: '#3b82f6',
        borderRadius: '50%', margin: '0 auto 16px',
        animation: 'adminSpin 0.8s linear infinite',
      }} />
      Loading...
    </div>
  );
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div style={{ textAlign: 'center', padding: '60px 20px', color: '#dc2626' }}>
      <div style={{ marginBottom: 12, fontSize: 14 }}>{message}</div>
      <button onClick={onRetry} style={{ ...iconBtnStyle, margin: '0 auto' }}>Retry</button>
    </div>
  );
}

const thStyle: React.CSSProperties = {
  padding: '12px 16px',
  textAlign: 'left',
  fontSize: 11,
  fontWeight: 700,
  color: COLORS.slateLight,
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  fontFamily: FONTS.body,
};

const tdStyle: React.CSSProperties = {
  padding: '14px 16px',
  verticalAlign: 'middle',
  fontFamily: FONTS.body,
};

const iconBtnStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 4,
  padding: '7px 10px',
  borderRadius: 8,
  border: '1px solid #e2e8f0',
  background: '#fff',
  color: COLORS.slate,
  fontSize: 13,
  cursor: 'pointer',
  fontFamily: FONTS.body,
};

const filterInputStyle: React.CSSProperties = {
  padding: '8px 12px',
  borderRadius: 8,
  border: '1px solid #e2e8f0',
  fontSize: 13,
  fontFamily: FONTS.body,
  outline: 'none',
  background: '#fff',
  color: COLORS.navy,
};

/* ─── Main AdminPanel ──────────────────────────────────────── */
type Tab = 'users' | 'audit';

export default function AdminPanel({ onBack }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>('users');

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'users', label: 'Users', icon: <Users size={15} /> },
    { id: 'audit', label: 'Audit Log', icon: <FileText size={15} /> },
  ];

  return (
    <>
      <style>{`@keyframes adminSpin { to { transform: rotate(360deg); } }`}</style>
      <div style={{ minHeight: '100vh', background: '#f1f5f9', fontFamily: FONTS.body }}>
        {/* Header */}
        <div style={{
          background: '#1E293B',
          color: '#fff',
          padding: '0 32px',
          display: 'flex',
          alignItems: 'center',
          gap: 0,
          height: 56,
          boxShadow: '0 1px 0 rgba(255,255,255,0.06)',
        }}>
          <button
            onClick={onBack}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 6,
              padding: '8px 0', fontSize: 13, fontFamily: FONTS.body,
            }}
          >
            <ArrowLeft size={15} />
            Back
          </button>
          <div style={{ width: 1, height: 20, background: '#334155', margin: '0 20px' }} />
          <Shield size={17} color="#3b82f6" style={{ marginRight: 8 }} />
          <span style={{ fontFamily: FONTS.head, fontWeight: 700, fontSize: 16, color: '#fff' }}>
            Admin Panel
          </span>

          {/* Tab nav */}
          <div style={{ display: 'flex', gap: 4, marginLeft: 'auto' }}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '6px 16px',
                  borderRadius: 6,
                  border: 'none',
                  background: activeTab === tab.id ? 'rgba(59,130,246,0.2)' : 'transparent',
                  color: activeTab === tab.id ? '#93c5fd' : '#94a3b8',
                  fontSize: 13,
                  fontWeight: activeTab === tab.id ? 600 : 400,
                  cursor: 'pointer',
                  fontFamily: FONTS.body,
                  transition: 'all 0.15s',
                }}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
          {activeTab === 'users' ? <UsersTab /> : <AuditTab />}
        </div>
      </div>
    </>
  );
}
