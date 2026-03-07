import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Shield, Users, FileText, RefreshCw, CheckCircle, XCircle, Download, Lock, Check, ChevronRight, UserPlus, Trash2, X, Edit, Key } from 'lucide-react';
import { COLORS, FONTS } from '@/config/tokens';
import { adminService } from '@/services/adminService';
import type { UserProfile } from '@/services/authService';
import type { AuditEntry, AuditFilters } from '@/services/adminService';
import { useAppConfig } from '@/config/AppConfigContext';
import { useToast } from '@/context/ToastContext';
import { MARKET_IDS, MARKET_LABELS } from '@/config/markets';
import { NAV_SECTION_ORDER } from '@/config/navigation';
import type { MarketId, Persona } from '@/types';
import { useAuth } from '@/context/AuthContext';
import AppSelect from '@/components/shared/AppSelect';
import {
  getEffectivePermissions,
  getSectionGroupKey,
  getQualityProgramSubgroupKey,
  QUALITY_PROGRAM_FAMILY_LABELS,
  QUALITY_PROGRAM_FAMILY_ORDER,
} from '@/lib/permissionResolver';

interface AdminPanelProps {
  onBack: () => void;
}

const ROLE_COLORS: Record<string, { bg: string; text: string }> = {
  admin: { bg: '#dbeafe', text: '#1d4ed8' },
  care_coordinator: { bg: '#dcfce7', text: '#15803d' },
  manager: { bg: '#fef9c3', text: '#a16207' },
  demo_user: { bg: '#ede9fe', text: '#5b21b6' },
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

/* ─── Add User Form ────────────────────────────────────────── */
const ROLES = [
  { value: 'care_coordinator', label: 'Care Coordinator' },
  { value: 'manager', label: 'Manager' },
  { value: 'admin', label: 'Admin' },
  { value: 'demo_user', label: 'Demo User' },
];

function AddUserForm({ onSuccess, onCancel, mode = 'standard' }: { onSuccess: () => void; onCancel: () => void; mode?: 'standard' | 'demo' }) {
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(mode === 'demo' ? 'demo_user' : 'care_coordinator');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    
    // Client-side email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address (e.g., user@example.com)');
      setSaving(false);
      return;
    }

    // Password strength validation
    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      setSaving(false);
      return;
    }

    try {
      await adminService.createUser({ email: email.trim(), password, displayName, role });
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create user');
    } finally {
      setSaving(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    padding: '8px 12px', borderRadius: 8, border: '1px solid #e2e8f0',
    fontSize: 13, fontFamily: FONTS.body, color: COLORS.navy,
    background: '#fff', outline: 'none', width: '100%', boxSizing: 'border-box',
  };

  return (
    <div data-testid={mode === 'demo' ? 'add-demo-user-form' : 'add-user-form'} style={{
      background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 12,
      padding: '20px 24px', marginBottom: 20,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>{mode === 'demo' ? 'Add Demo User' : 'Add New User'}</div>
        <button onClick={onCancel} style={{ background: 'none', border: 'none', cursor: 'pointer', color: COLORS.slateLight }}>
          <X size={16} />
        </button>
      </div>
      {mode === 'demo' && (
        <div style={{ background: '#f5f3ff', border: '1px solid #ddd6fe', borderRadius: 8, padding: '8px 10px', fontSize: 12, color: '#5b21b6', marginBottom: 12 }}>
          Demo users can access all markets and personas, but cannot add or delete users.
        </div>
      )}
      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 8, padding: '8px 12px', fontSize: 13, color: '#dc2626', marginBottom: 12 }}>
          {error}
        </div>
      )}
      <form onSubmit={submit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.slate, marginBottom: 4, fontFamily: FONTS.body }}>Full Name *</label>
            <input data-testid="user-form-name-input" required value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Jane Smith" style={inputStyle} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.slate, marginBottom: 4, fontFamily: FONTS.body }}>Email *</label>
            <input data-testid="user-form-email-input" required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="jane@example.com" style={inputStyle} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.slate, marginBottom: 4, fontFamily: FONTS.body }}>Password *</label>
            <input data-testid="user-form-password-input" required type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 8 characters" style={inputStyle} />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.slate, marginBottom: 4, fontFamily: FONTS.body }}>Role</label>
            {mode === 'demo' ? (
              <input value="Demo User" disabled style={{ ...inputStyle, background: '#f8fafc', color: '#64748b' }} />
            ) : (
              <AppSelect
                value={role}
                onChange={setRole}
                options={ROLES.map((roleOption) => ({ value: roleOption.value, label: roleOption.label }))}
                selectStyle={inputStyle}
              />
            )}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button data-testid="user-form-cancel-button" type="button" onClick={onCancel} style={{ ...iconBtnStyle, padding: '8px 16px', fontSize: 13 }}>Cancel</button>
          <button
            data-testid="user-form-submit-button"
            type="submit"
            disabled={saving}
            style={{
              padding: '8px 20px', borderRadius: 8, border: 'none',
              background: saving ? '#93c5fd' : '#2563eb', color: '#fff',
              fontSize: 13, fontWeight: 600, cursor: saving ? 'not-allowed' : 'pointer',
              fontFamily: FONTS.body,
            }}
          >
            {saving ? 'Creating...' : 'Create User'}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ─── Edit User Modal ───────────────────────────────────────── */
interface EditUserModalProps {
  user: UserProfile;
  onSuccess: () => void;
  onCancel: () => void;
}

function EditUserModal({ user, onSuccess, onCancel }: EditUserModalProps) {
  const [displayName, setDisplayName] = useState(user.displayName);
  const [role, setRole] = useState(user.role);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [showPasswordFields, setShowPasswordFields] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      // Update basic info
      const updates: Record<string, unknown> = {};
      if (displayName !== user.displayName) updates.displayName = displayName;
      if (role !== user.role) updates.role = role;

      // Update password if provided
      if (showPasswordFields && newPassword) {
        if (newPassword.length < 8) {
          setError('Password must be at least 8 characters long');
          setSaving(false);
          return;
        }
        if (newPassword !== confirmPassword) {
          setError('Passwords do not match');
          setSaving(false);
          return;
        }
        updates.password = newPassword;
      }

      if (Object.keys(updates).length > 0) {
        await adminService.updateUser(user.id, updates);
      }
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update user');
    } finally {
      setSaving(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    padding: '8px 12px', borderRadius: 8, border: '1px solid #e2e8f0',
    fontSize: 13, fontFamily: FONTS.body, color: COLORS.navy,
    background: '#fff', outline: 'none', width: '100%', boxSizing: 'border-box',
  };

  const passwordStatus = (user as any).passwordStatus || 'set';

  return (
    <>
      {/* Modal Backdrop */}
      <div 
        onClick={onCancel}
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(0, 0, 0, 0.5)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {/* Modal Content */}
        <div 
          onClick={(e) => e.stopPropagation()}
          data-testid="edit-user-modal"
          style={{
            background: '#fff',
            borderRadius: 12,
            padding: '24px',
            width: '90%',
            maxWidth: 540,
            maxHeight: '90vh',
            overflow: 'auto',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>Edit User</div>
              <div style={{ fontSize: 12, color: COLORS.slateLight, marginTop: 4 }}>{user.email}</div>
            </div>
            <button onClick={onCancel} style={{ background: 'none', border: 'none', cursor: 'pointer', color: COLORS.slateLight }}>
              <X size={20} />
            </button>
          </div>

          {error && (
            <div style={{ background: '#fef2f2', border: '1px solid #fca5a5', borderRadius: 8, padding: '10px 12px', fontSize: 13, color: '#dc2626', marginBottom: 16 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Basic Info */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.slate, marginBottom: 6, fontFamily: FONTS.body }}>Full Name *</label>
              <input
                data-testid="edit-user-name-input"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Jane Smith"
                style={inputStyle}
              />
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.slate, marginBottom: 6, fontFamily: FONTS.body }}>Email</label>
              <input
                value={user.email}
                disabled
                style={{ ...inputStyle, background: '#f8fafc', color: '#94a3b8', cursor: 'not-allowed' }}
              />
              <div style={{ fontSize: 11, color: COLORS.slateLight, marginTop: 4 }}>Email cannot be changed</div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.slate, marginBottom: 6, fontFamily: FONTS.body }}>Role</label>
              <AppSelect
                dataTestId="edit-user-role-select"
                value={role}
                onChange={setRole}
                options={ROLES.map((roleOption) => ({ value: roleOption.value, label: roleOption.label }))}
                selectStyle={inputStyle}
              />
            </div>

            {/* Password Section */}
            <div style={{ 
              background: '#f8fafc', 
              border: '1px solid #e2e8f0', 
              borderRadius: 8, 
              padding: 16, 
              marginBottom: 20 
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: COLORS.navy, fontFamily: FONTS.body }}>Password</div>
                  <div style={{ fontSize: 11, color: COLORS.slateLight, marginTop: 2 }}>
                    Status: <span style={{ fontWeight: 600, color: passwordStatus === 'set' ? '#16a34a' : '#dc2626' }}>
                      {passwordStatus === 'set' ? 'Password Set' : 'No Password'}
                    </span>
                  </div>
                </div>
                {!showPasswordFields && (
                  <button
                    data-testid="change-password-button"
                    type="button"
                    onClick={() => setShowPasswordFields(true)}
                    style={{
                      padding: '6px 12px',
                      borderRadius: 6,
                      border: '1px solid #bfdbfe',
                      background: '#eff6ff',
                      color: '#2563eb',
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontFamily: FONTS.body,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Key size={14} />
                    Change Password
                  </button>
                )}
              </div>

              {showPasswordFields && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ marginBottom: 12 }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.slate, marginBottom: 4, fontFamily: FONTS.body }}>New Password *</label>
                    <input
                      data-testid="edit-user-new-password-input"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 8 characters"
                      style={inputStyle}
                      required={showPasswordFields}
                    />
                  </div>
                  <div style={{ marginBottom: 12 }}>
                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: COLORS.slate, marginBottom: 4, fontFamily: FONTS.body }}>Confirm Password *</label>
                    <input
                      data-testid="edit-user-confirm-password-input"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      style={inputStyle}
                      required={showPasswordFields}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordFields(false);
                      setNewPassword('');
                      setConfirmPassword('');
                    }}
                    style={{
                      padding: '4px 8px',
                      fontSize: 11,
                      border: 'none',
                      background: 'transparent',
                      color: COLORS.slate,
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                  >
                    Cancel password change
                  </button>
                </div>
              )}
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button
                data-testid="edit-user-cancel-button"
                type="button"
                onClick={onCancel}
                style={{ ...iconBtnStyle, padding: '8px 16px', fontSize: 13 }}
              >
                Cancel
              </button>
              <button
                data-testid="edit-user-submit-button"
                type="submit"
                disabled={saving}
                style={{
                  padding: '8px 20px',
                  borderRadius: 8,
                  border: 'none',
                  background: saving ? '#93c5fd' : '#2563eb',
                  color: '#fff',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: saving ? 'not-allowed' : 'pointer',
                  fontFamily: FONTS.body,
                }}
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}

/* ─── Users Tab ────────────────────────────────────────────── */
function UsersTab() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [forbidden, setForbidden] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [addFormMode, setAddFormMode] = useState<'none' | 'standard' | 'demo'>('none');
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    setForbidden(false);
    try {
      const result = await adminService.listUsers();
      setUsers(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to load users';
      if (!isAdmin && /403|forbidden|admin access required/i.test(message)) {
        setForbidden(true);
      } else {
        setError(message);
      }
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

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

  const deleteUser = async (user: UserProfile) => {
    if (!window.confirm(`Delete "${user.displayName}" (${user.email})? This cannot be undone.`)) return;
    setActionLoading(user.id);
    try {
      await adminService.deleteUser(user.id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={load} />;
  if (forbidden) {
    return (
      <div
        data-testid="users-forbidden-state"
        style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', padding: 20 }}
      >
        <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head, marginBottom: 6 }}>
          User Management
        </div>
        <div style={{ fontSize: 13, color: COLORS.slateLight }}>
          You do not have permission to manage users.
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>User Management</div>
          <div style={{ fontSize: 13, color: COLORS.slateLight, marginTop: 2 }}>{users.length} users total</div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button data-testid="users-refresh-button" onClick={load} style={iconBtnStyle}><RefreshCw size={15} /></button>
          {isAdmin && (
            <>
              <button
                data-testid="add-user-button"
                onClick={() => setAddFormMode((prev) => prev === 'standard' ? 'none' : 'standard')}
                style={{
                  ...iconBtnStyle,
                  gap: 6, padding: '7px 14px', fontSize: 13, fontWeight: 600,
                  background: addFormMode === 'standard' ? '#eff6ff' : '#fff',
                  color: addFormMode === 'standard' ? '#2563eb' : COLORS.slate,
                  borderColor: addFormMode === 'standard' ? '#bfdbfe' : '#e2e8f0',
                }}
              >
                <UserPlus size={15} />
                Add User
              </button>
              <button
                data-testid="add-demo-user-button"
                onClick={() => setAddFormMode((prev) => prev === 'demo' ? 'none' : 'demo')}
                style={{
                  ...iconBtnStyle,
                  gap: 6, padding: '7px 14px', fontSize: 13, fontWeight: 600,
                  background: addFormMode === 'demo' ? '#ede9fe' : '#fff',
                  color: addFormMode === 'demo' ? '#5b21b6' : COLORS.slate,
                  borderColor: addFormMode === 'demo' ? '#c4b5fd' : '#e2e8f0',
                }}
              >
                <UserPlus size={15} />
                Add Demo User
              </button>
            </>
          )}
        </div>
      </div>

      {isAdmin && addFormMode !== 'none' && (
        <AddUserForm
          mode={addFormMode}
          onSuccess={() => { setAddFormMode('none'); load(); }}
          onCancel={() => setAddFormMode('none')}
        />
      )}

      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              {['Name', 'Email', 'Role', 'Status', 'Created', ...(isAdmin ? ['Actions'] : [])].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((user, i) => (
              <tr key={user.id} data-testid={`user-row-${user.id}`} style={{ borderBottom: i < users.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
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
                    {user.isActive ? <CheckCircle size={14} color="#16a34a" /> : <XCircle size={14} color="#dc2626" />}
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
                {isAdmin && (
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        data-testid={`edit-user-${user.id}`}
                        onClick={() => setEditingUser(user)}
                        title="Edit user"
                        style={{
                          padding: '5px 12px',
                          borderRadius: 6,
                          border: '1px solid #bfdbfe',
                          background: '#eff6ff',
                          color: '#2563eb',
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: 'pointer',
                          fontFamily: FONTS.body,
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <Edit size={12} />
                        Edit
                      </button>
                      <button
                        data-testid={`toggle-user-active-${user.id}`}
                        onClick={() => toggleActive(user)}
                        disabled={actionLoading === user.id}
                        style={{
                          padding: '5px 14px', borderRadius: 6,
                          border: `1px solid ${user.isActive ? '#fca5a5' : '#86efac'}`,
                          background: user.isActive ? '#fef2f2' : '#f0fdf4',
                          color: user.isActive ? '#dc2626' : '#16a34a',
                          fontSize: 12, fontWeight: 600,
                          cursor: actionLoading === user.id ? 'not-allowed' : 'pointer',
                          opacity: actionLoading === user.id ? 0.5 : 1,
                          fontFamily: FONTS.body,
                        }}
                      >
                        {user.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        data-testid={`delete-user-${user.id}`}
                        onClick={() => deleteUser(user)}
                        disabled={actionLoading === user.id}
                        title="Delete user"
                        style={{
                          padding: '5px 8px', borderRadius: 6,
                          border: '1px solid #fca5a5', background: '#fef2f2', color: '#dc2626',
                          cursor: actionLoading === user.id ? 'not-allowed' : 'pointer',
                          opacity: actionLoading === user.id ? 0.5 : 1,
                          display: 'flex', alignItems: 'center',
                        }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Edit User Modal */}
      {editingUser && (
        <EditUserModal
          user={editingUser}
          onSuccess={() => {
            setEditingUser(null);
            load();
          }}
          onCancel={() => setEditingUser(null)}
        />
      )}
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

function formatAuditDate(value?: string | null): string {
  if (!value) return '—';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleString();
}

function toDurationLabel(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

function computeSessionDurationSeconds(entry: AuditEntry, nowMs: number): number | null {
  if (typeof entry.sessionDurationSeconds === 'number') return Math.max(0, entry.sessionDurationSeconds);
  const loginTime = entry.loginTime || (entry.action === 'USER_LOGIN' ? entry.timestamp : null);
  if (!loginTime) return null;
  const loginMs = Date.parse(loginTime);
  if (!Number.isFinite(loginMs)) return null;
  const endSource = entry.logoutTime || (entry.sessionStatus === 'active' ? new Date(nowMs).toISOString() : null);
  if (!endSource) return null;
  const endMs = Date.parse(endSource);
  if (!Number.isFinite(endMs)) return null;
  return Math.max(0, Math.round((endMs - loginMs) / 1000));
}

function AuditTab() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState<AuditFilters>({ page: 1, pageSize: 50 });
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [exporting, setExporting] = useState(false);
  const [nowMs, setNowMs] = useState(Date.now());

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await adminService.getAuditLog({ ...filters, page });
      const items = result.items || result.results || [];
      setEntries(items);
      setTotal(result.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load audit log');
    } finally {
      setLoading(false);
    }
  }, [filters, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const timer = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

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
          <div data-testid="audit-log-title" style={{ fontSize: 18, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>Audit Log</div>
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
          onChange={e => { setPage(1); setFilters(f => ({ ...f, startDate: e.target.value || undefined })); }}
          style={filterInputStyle}
        />
        <input
          type="date"
          placeholder="End date"
          onChange={e => { setPage(1); setFilters(f => ({ ...f, endDate: e.target.value || undefined })); }}
          style={filterInputStyle}
        />
        <input
          placeholder="Filter by user email..."
          onChange={e => { setPage(1); setFilters(f => ({ ...f, user: e.target.value || undefined })); }}
          style={{ ...filterInputStyle, minWidth: 200 }}
        />
        <input
          placeholder="Filter by action..."
          onChange={e => { setPage(1); setFilters(f => ({ ...f, action: e.target.value || undefined })); }}
          style={filterInputStyle}
        />
        <AppSelect
          ariaLabel="Filter by session status"
          dataTestId="audit-session-status-filter"
          value={filters.sessionStatus || 'all'}
          onChange={(value) => { setPage(1); setFilters((f) => ({ ...f, sessionStatus: value === 'all' ? undefined : value })); }}
          options={[
            { value: 'all', label: 'All Sessions' },
            { value: 'active', label: 'Active' },
            { value: 'completed', label: 'Completed' },
            { value: 'expired', label: 'Expired' },
          ]}
          minWidth={160}
          selectStyle={{ height: 36 }}
        />
      </div>

      <div data-testid="audit-log-table" style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              {['Timestamp', 'Actor', 'Action', 'Entity/Target', 'Login Time', 'Logout Time', 'Session Duration', 'Session Status', 'Details/Metadata'].map(h => (
                <th key={h} style={thStyle}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {entries.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', padding: '40px', color: COLORS.slateLight, fontSize: 14 }}>
                  No audit entries found
                </td>
              </tr>
            ) : entries.map((entry, i) => {
              const actionColor = ACTION_COLORS[entry.action] ?? { bg: '#f1f5f9', text: '#475569' };
              const durationSeconds = computeSessionDurationSeconds(entry, nowMs);
              const status = entry.sessionStatus || (entry.action === 'USER_LOGIN' ? 'active' : null);
              const durationLabel = durationSeconds === null ? '—' : toDurationLabel(durationSeconds);
              const statusLabel = status
                ? status.charAt(0).toUpperCase() + status.slice(1)
                : '—';
              const statusTone = status === 'active'
                ? { bg: '#dcfce7', text: '#15803d' }
                : status === 'expired'
                  ? { bg: '#fee2e2', text: '#b91c1c' }
                  : { bg: '#f1f5f9', text: '#475569' };
              return (
                <tr key={entry.id} style={{ borderBottom: i < entries.length - 1 ? '1px solid #f1f5f9' : 'none' }}>
                  <td style={tdStyle}>
                    <div style={{ fontSize: 12, color: COLORS.slateLight }}>
                      {formatAuditDate(entry.timestamp)}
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
                    {entry.entityId && <div style={{ fontSize: 11, color: COLORS.slateLight }}>ID: {entry.entityId}</div>}
                  </td>
                  <td style={tdStyle}>
                    <div style={{ fontSize: 12, color: COLORS.slate }}>{formatAuditDate(entry.loginTime || (entry.action === 'USER_LOGIN' ? entry.timestamp : null))}</div>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ fontSize: 12, color: COLORS.slate }}>{formatAuditDate(entry.logoutTime)}</div>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ fontSize: 12, color: COLORS.slate }}>
                      {status === 'active' && durationSeconds !== null ? `Active • ${durationLabel}` : durationLabel}
                    </div>
                  </td>
                  <td style={tdStyle}>
                    <span style={{
                      display: 'inline-block',
                      padding: '2px 8px',
                      borderRadius: 20,
                      fontSize: 11,
                      fontWeight: 600,
                      background: statusTone.bg,
                      color: statusTone.text,
                    }}>
                      {statusLabel}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ fontSize: 12, color: COLORS.slate, maxWidth: 340, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {entry.newValue ? JSON.stringify(entry.newValue) : entry.previousValue ? JSON.stringify(entry.previousValue) : '—'}
                    </div>
                    {(entry.ipAddress || entry.device) && (
                      <div style={{ fontSize: 11, color: COLORS.slateLight, marginTop: 4 }}>
                        {entry.ipAddress ? `IP ${entry.ipAddress}` : 'IP —'}
                        {entry.device ? ` • ${entry.device}` : ''}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {total > (filters.pageSize ?? 50) && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
          <button
            disabled={page <= 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
            style={{ ...iconBtnStyle, opacity: page <= 1 ? 0.4 : 1 }}
          >
            Previous
          </button>
          <span style={{ fontSize: 13, color: COLORS.slateLight, padding: '8px 12px' }}>
            {(page - 1) * (filters.pageSize ?? 50) + 1}–{Math.min(page * (filters.pageSize ?? 50), total)} of {total}
          </span>
          <button
            disabled={page * (filters.pageSize ?? 50) >= total}
            onClick={() => setPage(p => p + 1)}
            style={{ ...iconBtnStyle, opacity: page * (filters.pageSize ?? 50) >= total ? 0.4 : 1 }}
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

/* ─── Toggle Button ────────────────────────────────────────── */
function ToggleBtn({ enabled, onClick, size = 28, dataTestId }: { enabled: boolean; onClick: () => void; size?: number; dataTestId?: string }) {
  return (
    <button
      data-testid={dataTestId}
      aria-pressed={enabled}
      onClick={onClick}
      style={{
        width: size, height: size, borderRadius: 8,
        border: enabled ? 'none' : `1.5px solid ${COLORS.border}`,
        background: enabled ? '#0a8a7a' : COLORS.white,
        color: enabled ? '#fff' : '#b8c4ce',
        cursor: 'pointer',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        transition: 'all 0.15s',
      }}
    >
      {enabled ? <Check style={{ width: 14, height: 14 }} /> : <span style={{ width: 14, height: 14 }} />}
    </button>
  );
}

/* ─── Section Access Tab ───────────────────────────────────── */
function SectionAccessTab() {
  const {
    navSections,
    qualityGroups,
    personasByMarket,
    replaceMarketPersonas,
    savePersonasConfig,
  } = useAppConfig();
  const { addToast } = useToast();

  const [adminMarket, setAdminMarket] = useState<MarketId>('medicare');
  const [draftByMarket, setDraftByMarket] = useState<Record<MarketId, Persona[]>>(personasByMarket);
  const [isDirty, setIsDirty] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const [editorMode, setEditorMode] = useState<'create' | 'edit'>('create');
  const [editorMarket, setEditorMarket] = useState<MarketId>('medicare');
  const [editorPersonaId, setEditorPersonaId] = useState('');
  const [personaTitle, setPersonaTitle] = useState('');
  const [personaName, setPersonaName] = useState('');
  const [personaDescription, setPersonaDescription] = useState('');
  const [personaSections, setPersonaSections] = useState<string[]>([]);
  const [isPersonaDirty, setIsPersonaDirty] = useState(false);

  const personas = draftByMarket[adminMarket] || [];
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [accessPersonaId, setAccessPersonaId] = useState('');
  const [accessSearch, setAccessSearch] = useState('');
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set());
  const [collapsedQualityFamilies, setCollapsedQualityFamilies] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!isDirty) setDraftByMarket(personasByMarket);
  }, [personasByMarket, isDirty]);

  useEffect(() => {
    const marketPersonas = draftByMarket[adminMarket] || [];
    if (!accessPersonaId || !marketPersonas.some((persona) => persona.id === accessPersonaId)) {
      setAccessPersonaId(marketPersonas[0]?.id || '');
    }
  }, [adminMarket, draftByMarket, accessPersonaId]);

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (!isDirty) return;
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [isDirty]);

  const editorPersonas = draftByMarket[editorMarket] || [];
  const editorPersona = editorPersonas.find((p) => p.id === editorPersonaId) || null;

  useEffect(() => {
    if (editorMode !== 'edit') return;
    if (!editorPersona) return;
    setPersonaTitle(editorPersona.title);
    setPersonaName(editorPersona.name);
    setPersonaDescription(editorPersona.description);
    setPersonaSections([...editorPersona.navSections]);
    setIsPersonaDirty(false);
  }, [editorMode, editorPersona]);

  const resetPersonaEditor = () => {
    setEditorMode('create');
    setEditorPersonaId('');
    setPersonaTitle('');
    setPersonaName('');
    setPersonaDescription('');
    setPersonaSections([]);
    setIsPersonaDirty(false);
  };

  const confirmLosePersonaChanges = (): boolean => {
    if (!isPersonaDirty) return true;
    return window.confirm('You have unsaved persona changes. Discard them?');
  };

  const allQualityProgramIds = qualityGroups.flatMap((g) => g.programs.map((p) => p.id));
  const sectionsForMarket = (market: MarketId) =>
    navSections
      .filter((section) => {
        const allowedMarkets = section.allowedMarkets || section.marketVisibility;
        return !allowedMarkets || allowedMarkets.length === 0 || allowedMarkets.includes(market);
      })
      .sort((a, b) => {
        const ai = NAV_SECTION_ORDER.indexOf(a.id);
        const bi = NAV_SECTION_ORDER.indexOf(b.id);
        return (ai === -1 ? 999 : ai) - (bi === -1 ? 999 : bi);
      });
  const sectionsForAdminMarket = sectionsForMarket(adminMarket);
  const sectionsForEditorMarket = sectionsForMarket(editorMarket);
  const sectionById = new Map(navSections.map((s) => [s.id, s]));
  const sectionParentBySubId = new Map<string, string>();
  for (const section of navSections) {
    for (const sub of section.subs || []) sectionParentBySubId.set(sub.id, section.id);
  }

  const applySnapshot = async (snapshot: Record<MarketId, Persona[]>, successMessage: string) => {
    setIsSaving(true);
    try {
      for (const market of MARKET_IDS) {
        replaceMarketPersonas(market, snapshot[market] || []);
      }
      await savePersonasConfig(snapshot);
      setDraftByMarket(snapshot);
      setIsDirty(false);
      addToast(successMessage, 'success');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save access settings';
      addToast(message, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const setPersonaInDraft = (market: MarketId, personaId: string, updater: (persona: Persona) => Persona) => {
    setDraftByMarket((prev) => ({
      ...prev,
      [market]: (prev[market] || []).map((persona) => (
        persona.id === personaId ? updater(persona) : persona
      )),
    }));
    setIsDirty(true);
  };

  const toggle = (id: string) =>
    setCollapsed(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });

  const handleToggleSection = (market: MarketId, personaId: string, sectionId: string) => {
    const section = sectionById.get(sectionId);
    setPersonaInDraft(market, personaId, (persona) => {
      const has = persona.navSections.includes(sectionId);
      const sectionSubs = (section?.subs || []).filter((sub) => sub.active !== false).map((sub) => sub.id);
      const nextSections = has
        ? persona.navSections.filter((id) => id !== sectionId)
        : [...persona.navSections, sectionId];
      const nextSubItems = has
        ? (persona.navSubItems || []).filter((id) => !sectionSubs.includes(id))
        : Array.from(new Set([...(persona.navSubItems || []), ...sectionSubs]));
      const nextPrograms = sectionId === 'quality-programs'
        ? (has ? persona.qualityPrograms.filter((id) => !allQualityProgramIds.includes(id)) : Array.from(new Set([...persona.qualityPrograms, ...allQualityProgramIds])))
        : persona.qualityPrograms;

      return {
        ...persona,
        navSections: nextSections,
        navSubItems: nextSubItems,
        qualityPrograms: nextPrograms,
      };
    });
  };

  const handleToggleSub = (market: MarketId, personaId: string, subId: string) => {
    const parentId = sectionParentBySubId.get(subId);
    setPersonaInDraft(market, personaId, (persona) => {
      const has = (persona.navSubItems || []).includes(subId);
      const nextSubItems = has
        ? (persona.navSubItems || []).filter((id) => id !== subId)
        : [...(persona.navSubItems || []), subId];
      const nextSections = !has && parentId && !persona.navSections.includes(parentId)
        ? [...persona.navSections, parentId]
        : persona.navSections;
      return { ...persona, navSections: nextSections, navSubItems: nextSubItems };
    });
  };

  const handleToggleProgram = (market: MarketId, personaId: string, programId: string) => {
    setPersonaInDraft(market, personaId, (persona) => {
      const has = persona.qualityPrograms.includes(programId);
      const nextPrograms = has
        ? persona.qualityPrograms.filter((id) => id !== programId)
        : [...persona.qualityPrograms, programId];
      const nextSections = !has && !persona.navSections.includes('quality-programs')
        ? [...persona.navSections, 'quality-programs']
        : persona.navSections;
      return { ...persona, navSections: nextSections, qualityPrograms: nextPrograms };
    });
  };

  const makePersonaId = (title: string) =>
    title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || `persona-${Date.now()}`;

  const handleSavePersona = async () => {
    if (!personaTitle.trim() || !editorMarket) return;

    const sectionIds = Array.from(new Set(personaSections));
    const subIds = sectionsForEditorMarket
      .filter((section) => sectionIds.includes(section.id))
      .flatMap((section) => (section.subs || []).filter((sub) => sub.active !== false).map((sub) => sub.id));
    const programIds = sectionIds.includes('quality-programs') ? allQualityProgramIds : [];

    const snapshot: Record<MarketId, Persona[]> = {
      ...draftByMarket,
      medicaid: [...(draftByMarket.medicaid || [])],
      medicare: [...(draftByMarket.medicare || [])],
      'payer-all': [...(draftByMarket['payer-all'] || [])],
      acos: [...(draftByMarket.acos || [])],
      'health-system': [...(draftByMarket['health-system'] || [])],
    };

    const marketList = [...(snapshot[editorMarket] || [])];
    const existing = editorMode === 'edit' ? marketList.find((p) => p.id === editorPersonaId) || null : null;

    let id = existing?.id || makePersonaId(personaTitle);
    if (!existing) {
      const ids = new Set(marketList.map((p) => p.id));
      let suffix = 1;
      while (ids.has(id)) {
        id = `${makePersonaId(personaTitle)}-${suffix}`;
        suffix += 1;
      }
    }

    const nextPersona: Persona = {
      id,
      title: personaTitle.trim(),
      name: personaName.trim() || personaTitle.trim(),
      description: personaDescription.trim() || 'Custom persona',
      icon: existing?.icon || marketList[0]?.icon || sectionsForEditorMarket[0]?.icon || navSections[0].icon,
      navSections: sectionIds,
      navSubItems: Array.from(new Set(subIds)),
      qualityPrograms: Array.from(new Set(programIds)),
    };

    const idx = marketList.findIndex((p) => p.id === id);
    if (idx === -1) marketList.push(nextPersona);
    else marketList[idx] = nextPersona;
    snapshot[editorMarket] = marketList;

    await applySnapshot(snapshot, editorMode === 'create' ? 'Persona created and access saved' : 'Persona updated and access saved');

    if (editorMarket === adminMarket) {
      setEditorPersonaId(id);
    }
    if (editorMode === 'create') setEditorMode('edit');
    setIsPersonaDirty(false);
  };

  const handleSaveAccess = async () => {
    await applySnapshot(draftByMarket, 'Selection Access saved');
  };

  const switchAdminMarket = (nextMarket: MarketId) => {
    if (isDirty && !window.confirm('You have unsaved Selection Access changes. Discard them and switch market?')) {
      return;
    }
    setAdminMarket(nextMarket);
    setDraftByMarket(personasByMarket);
    setIsDirty(false);
  };

  const handleDiscardAccessChanges = () => {
    if (!isDirty) return;
    if (!window.confirm('Discard unsaved Selection Access changes?')) return;
    setDraftByMarket(personasByMarket);
    setIsDirty(false);
    addToast('Unsaved changes discarded', 'info');
  };

  const handleDiscardPersonaChanges = () => {
    if (!isPersonaDirty) return;
    if (!window.confirm('Discard unsaved persona changes?')) return;
    if (editorMode === 'edit' && editorPersona) {
      setPersonaTitle(editorPersona.title);
      setPersonaName(editorPersona.name);
      setPersonaDescription(editorPersona.description);
      setPersonaSections([...editorPersona.navSections]);
    } else {
      setPersonaTitle('');
      setPersonaName('');
      setPersonaDescription('');
      setPersonaSections([]);
    }
    setIsPersonaDirty(false);
    addToast('Unsaved persona changes discarded', 'info');
  };

  const accessPersona = personas.find((persona) => persona.id === accessPersonaId) || null;
  const effectiveAccess = accessPersona
    ? getEffectivePermissions(accessPersona, navSections, qualityGroups, adminMarket)
    : null;

  const ACCESS_GROUPS: Array<{ key: string; label: string }> = [
    { key: 'core_navigation', label: 'Core Navigation' },
    { key: 'population_health', label: 'Population Health' },
    { key: 'risk', label: 'Risk' },
    { key: 'sdoh', label: 'SDOH' },
    { key: 'quality_programs', label: 'Quality Programs' },
    { key: 'care_management', label: 'Care Management' },
    { key: 'finance_operations', label: 'Finance / Operations' },
    { key: 'admin_ai_foundry', label: 'Admin / AI Foundry' },
  ];

  const sectionsByGroup = sectionsForAdminMarket.reduce<Record<string, typeof sectionsForAdminMarket>>((acc, section) => {
    const key = getSectionGroupKey(section.id);
    if (!acc[key]) acc[key] = [];
    acc[key].push(section);
    return acc;
  }, {});

  const qualityProgramsByFamily = qualityGroups
    .flatMap((group) =>
      group.programs.map((program) => ({
        program,
        groupId: group.id,
        groupLabel: group.label,
        familyKey: getQualityProgramSubgroupKey(group.id, program.id),
      }))
    )
    .reduce<Record<string, Array<{ program: { id: string; label: string }; groupId: string; groupLabel: string; familyKey: string }>>>((acc, item) => {
      if (!acc[item.familyKey]) acc[item.familyKey] = [];
      acc[item.familyKey].push(item);
      return acc;
    }, {});

  const marketPreferredFamily: Record<MarketId, string> = {
    medicaid: 'medicaid_quality',
    medicare: 'medicare_quality',
    'payer-all': 'commercial_quality',
    acos: 'aco_quality_measures',
    'health-system': 'health_system_quality',
  };

  const orderedQualityFamilies = [
    marketPreferredFamily[adminMarket],
    ...QUALITY_PROGRAM_FAMILY_ORDER,
  ].filter((value, index, arr) => value && arr.indexOf(value) === index);

  const toggleGroupEnabled = (groupKey: string, enable: boolean) => {
    if (!accessPersona) return;
    setPersonaInDraft(adminMarket, accessPersona.id, (persona) => {
      let nextSections = [...persona.navSections];
      let nextSubs = [...(persona.navSubItems || [])];
      let nextPrograms = [...persona.qualityPrograms];

      const targetSections = sectionsByGroup[groupKey] || [];
      const add = (value: string, arr: string[]) => (arr.includes(value) ? arr : [...arr, value]);

      for (const section of targetSections) {
        if (enable) {
          nextSections = add(section.id, nextSections);
          for (const sub of section.subs || []) {
            if (sub.active !== false) nextSubs = add(sub.id, nextSubs);
          }
        } else {
          nextSections = nextSections.filter((id) => id !== section.id);
          const subIds = (section.subs || []).map((sub) => sub.id);
          nextSubs = nextSubs.filter((id) => !subIds.includes(id));
        }
      }

      if (groupKey === 'quality_programs') {
        const allProgramIds = qualityGroups.flatMap((group) => group.programs.map((program) => program.id));
        if (enable) {
          nextSections = add('quality-programs', nextSections);
          for (const id of allProgramIds) nextPrograms = add(id, nextPrograms);
        } else {
          nextSections = nextSections.filter((id) => id !== 'quality-programs');
          nextPrograms = nextPrograms.filter((id) => !allProgramIds.includes(id));
        }
      }

      return {
        ...persona,
        navSections: Array.from(new Set(nextSections)),
        navSubItems: Array.from(new Set(nextSubs)),
        qualityPrograms: Array.from(new Set(nextPrograms)),
      };
    });
  };

  const toggleQualityFamilyEnabled = (familyKey: string, enable: boolean) => {
    if (!accessPersona) return;
    const familyProgramIds = (qualityProgramsByFamily[familyKey] || []).map((item) => item.program.id);
    if (familyProgramIds.length === 0) return;

    setPersonaInDraft(adminMarket, accessPersona.id, (persona) => {
      const add = (value: string, arr: string[]) => (arr.includes(value) ? arr : [...arr, value]);
      let nextPrograms = [...persona.qualityPrograms];
      let nextSections = [...persona.navSections];

      if (enable) {
        for (const programId of familyProgramIds) nextPrograms = add(programId, nextPrograms);
        nextSections = add('quality-programs', nextSections);
      } else {
        nextPrograms = nextPrograms.filter((programId) => !familyProgramIds.includes(programId));
      }

      return {
        ...persona,
        navSections: Array.from(new Set(nextSections)),
        qualityPrograms: Array.from(new Set(nextPrograms)),
      };
    });
  };

  const resetSelectedPersonaToMarketDefault = () => {
    if (!accessPersona) return;
    const sourcePersona = (personasByMarket[adminMarket] || []).find((persona) => persona.id === accessPersona.id);
    if (!sourcePersona) return;
    setPersonaInDraft(adminMarket, accessPersona.id, () => ({
      ...sourcePersona,
      navSections: [...sourcePersona.navSections],
      navSubItems: [...(sourcePersona.navSubItems || [])],
      qualityPrograms: [...sourcePersona.qualityPrograms],
    }));
  };

  if (true) {
    return (
      <div>
        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', padding: 18, marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>Persona Create / Edit</div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={() => {
                  if (!confirmLosePersonaChanges()) return;
                  resetPersonaEditor();
                }}
                style={{ ...iconBtnStyle, padding: '6px 12px', fontSize: 12, fontWeight: 600 }}
              >Create</button>
              <button
                onClick={() => {
                  if (!confirmLosePersonaChanges()) return;
                  setEditorMode('edit');
                  setIsPersonaDirty(false);
                }}
                style={{ ...iconBtnStyle, padding: '6px 12px', fontSize: 12, fontWeight: 600 }}
              >Edit</button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr 1fr', gap: 10, marginBottom: 10 }}>
            <AppSelect
              value={editorMarket}
              onChange={(value) => {
                if (!confirmLosePersonaChanges()) return;
                setEditorMarket(value as MarketId);
                setEditorPersonaId('');
                setIsPersonaDirty(false);
              }}
              options={MARKET_IDS.map((market) => ({ value: market, label: MARKET_LABELS[market] }))}
              selectStyle={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12, fontFamily: FONTS.body }}
            />
            {editorMode === 'edit' && (
              <AppSelect
                value={editorPersonaId}
                onChange={(value) => {
                  if (!confirmLosePersonaChanges()) return;
                  setEditorPersonaId(value);
                  setIsPersonaDirty(false);
                }}
                options={[
                  { value: '', label: 'Select persona...' },
                  ...editorPersonas.map((persona) => ({ value: persona.id, label: persona.title })),
                ]}
                selectStyle={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12, fontFamily: FONTS.body }}
              />
            )}
            <input value={personaTitle} onChange={(e) => { setPersonaTitle(e.target.value); setIsPersonaDirty(true); }} placeholder="Persona title (required)" style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12, fontFamily: FONTS.body }} />
            <input value={personaName} onChange={(e) => { setPersonaName(e.target.value); setIsPersonaDirty(true); }} placeholder="Display name" style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12, fontFamily: FONTS.body }} />
            <input value={personaDescription} onChange={(e) => { setPersonaDescription(e.target.value); setIsPersonaDirty(true); }} placeholder="Description" style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12, fontFamily: FONTS.body }} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 8, marginBottom: 12 }}>
            {sectionsForEditorMarket.map((section) => {
              const enabled = personaSections.includes(section.id);
              return (
                <label key={section.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', border: '1px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', background: enabled ? '#eff6ff' : '#fff' }}>
                  <input
                    type="checkbox"
                    checked={enabled}
                    onChange={() => {
                      setPersonaSections((prev) => prev.includes(section.id) ? prev.filter((id) => id !== section.id) : [...prev, section.id]);
                      setIsPersonaDirty(true);
                    }}
                  />
                  <span style={{ fontSize: 12, color: COLORS.navy }}>{section.label}</span>
                </label>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {isPersonaDirty ? (
              <span style={{ fontSize: 12, fontWeight: 700, color: '#b45309', fontFamily: FONTS.body }}>
                Unsaved persona changes
              </span>
            ) : <span />}
            <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={handleDiscardPersonaChanges}
              disabled={!isPersonaDirty || isSaving}
              style={{
                padding: '8px 14px', borderRadius: 8,
                border: `1px solid ${COLORS.border}`,
                background: !isPersonaDirty || isSaving ? '#f1f5f9' : '#fff',
                color: !isPersonaDirty || isSaving ? '#94a3b8' : COLORS.slate,
                fontSize: 12, fontWeight: 700, fontFamily: FONTS.body,
                cursor: !isPersonaDirty || isSaving ? 'not-allowed' : 'pointer',
              }}
            >
              Discard
            </button>
            <button
              onClick={handleSavePersona}
              disabled={isSaving || !isPersonaDirty || !personaTitle.trim() || !editorMarket || (editorMode === 'edit' && !editorPersonaId)}
              style={{
                padding: '8px 14px', borderRadius: 8, border: 'none',
                background: isSaving || !isPersonaDirty || !personaTitle.trim() || (editorMode === 'edit' && !editorPersonaId) ? '#94a3b8' : '#2563eb',
                color: '#fff', fontSize: 12, fontWeight: 700, fontFamily: FONTS.body,
                cursor: isSaving || !isPersonaDirty || !personaTitle.trim() || (editorMode === 'edit' && !editorPersonaId) ? 'not-allowed' : 'pointer',
              }}
            >
              {isSaving ? 'Saving...' : 'Save Persona'}
            </button>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 10, flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>Selection Access Control Plane</div>
            <div style={{ fontSize: 13, color: COLORS.slateLight, marginTop: 2 }}>
              Market → Persona → Access Group → Section → Subsection / Program
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {isDirty && (
              <span style={{ fontSize: 12, fontWeight: 700, color: '#b45309', fontFamily: FONTS.body }}>
                Unsaved changes
              </span>
            )}
            <AppSelect
              dataTestId="section-access-market-select"
              value={adminMarket}
              onChange={(value) => switchAdminMarket(value as MarketId)}
              options={MARKET_IDS.map((market) => ({ value: market, label: MARKET_LABELS[market] }))}
              selectStyle={{ padding: '7px 32px 7px 12px', borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 13, fontFamily: FONTS.body, fontWeight: 500, color: COLORS.navy }}
            />
            <AppSelect
              dataTestId="section-access-persona-select"
              value={accessPersonaId}
              onChange={(value) => setAccessPersonaId(value)}
              options={personas.map((persona) => ({ value: persona.id, label: persona.title }))}
              selectStyle={{ padding: '7px 32px 7px 12px', borderRadius: 8, border: `1px solid ${COLORS.border}`, fontSize: 13, fontFamily: FONTS.body, fontWeight: 500, color: COLORS.navy, minWidth: 220 }}
            />
            <input
              value={accessSearch}
              onChange={(e) => setAccessSearch(e.target.value)}
              placeholder="Search sections/programs"
              style={{ ...filterInputStyle, width: 220 }}
            />
            <button onClick={resetSelectedPersonaToMarketDefault} style={{ ...iconBtnStyle }}>Reset Persona</button>
            <button onClick={handleDiscardAccessChanges} disabled={!isDirty || isSaving} style={{ ...iconBtnStyle, opacity: !isDirty || isSaving ? 0.5 : 1 }}>
              Discard
            </button>
            <button data-testid="section-access-save-button" onClick={handleSaveAccess} disabled={!isDirty || isSaving} style={{ ...iconBtnStyle, background: '#2563eb', color: '#fff', border: 'none', opacity: !isDirty || isSaving ? 0.5 : 1 }}>
              {isSaving ? 'Saving...' : 'Save Access'}
            </button>
          </div>
        </div>

        {!accessPersona ? (
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 24, color: COLORS.slateLight }}>
            Select a persona to configure access.
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 12, marginBottom: 12 }}>
              <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14 }}>
                <div style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b', fontWeight: 700 }}>Context</div>
                <div style={{ marginTop: 8, fontSize: 14, fontWeight: 700, color: COLORS.navy }}>{MARKET_LABELS[adminMarket]} · {accessPersona.title}</div>
                <div style={{ marginTop: 4, fontSize: 12, color: COLORS.slateLight }}>{accessPersona.description}</div>
              </div>
              <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 14, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <div><div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Enabled Groups</div><div style={{ fontSize: 20, fontWeight: 800, color: COLORS.navy }}>{effectiveAccess?.enabledGroupKeys.size || 0}</div></div>
                <div><div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Enabled Sections</div><div style={{ fontSize: 20, fontWeight: 800, color: COLORS.navy }}>{effectiveAccess?.enabledSectionKeys.size || 0}</div></div>
                <div><div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Programs</div><div style={{ fontSize: 20, fontWeight: 800, color: COLORS.navy }}>{effectiveAccess?.enabledProgramKeys.size || 0}</div></div>
                <div><div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', fontWeight: 700 }}>Source</div><div style={{ fontSize: 12, fontWeight: 700, color: '#2563eb', marginTop: 4 }}>Override</div></div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {ACCESS_GROUPS.map((group) => {
                const sections = sectionsByGroup[group.key] || [];
                const qualityRoot = group.key === 'quality_programs';
                if (!qualityRoot && sections.length === 0) return null;
                const sectionMatches = (section: { label: string }) => section.label.toLowerCase().includes(accessSearch.trim().toLowerCase());
                const visibleSections = accessSearch.trim()
                  ? sections.filter(sectionMatches)
                  : sections;
                if (!qualityRoot && visibleSections.length === 0) return null;

                const enabledSections = sections.filter((section) => accessPersona.navSections.includes(section.id)).length;
                const sectionCount = sections.length || 1;
                const totalQualityPrograms = allQualityProgramIds.length;
                const enabledQualityPrograms = accessPersona.qualityPrograms.filter((id) => allQualityProgramIds.includes(id)).length;
                const groupEnabled = qualityRoot
                  ? accessPersona.navSections.includes('quality-programs') && enabledQualityPrograms === totalQualityPrograms && totalQualityPrograms > 0
                  : enabledSections > 0;
                const partial = qualityRoot
                  ? enabledQualityPrograms > 0 && enabledQualityPrograms < totalQualityPrograms
                  : !groupEnabled && enabledSections > 0;
                const groupId = `group-${group.key}`;
                const isCollapsed = collapsedGroups.has(groupId);
                const qualityFamilyCount = orderedQualityFamilies.filter((familyKey) => (qualityProgramsByFamily[familyKey] || []).length > 0).length;
                const enabledQualityFamilyCount = orderedQualityFamilies.filter((familyKey) => {
                  const familyPrograms = qualityProgramsByFamily[familyKey] || [];
                  return familyPrograms.length > 0 && familyPrograms.some(({ program }) => accessPersona.qualityPrograms.includes(program.id));
                }).length;

                return (
                  <div key={group.key} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                      <button onClick={() => setCollapsedGroups((prev) => {
                        const next = new Set(prev);
                        if (next.has(groupId)) next.delete(groupId); else next.add(groupId);
                        return next;
                      })} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <ChevronRight size={14} color="#64748b" style={{ transform: isCollapsed ? 'none' : 'rotate(90deg)', transition: 'transform 0.15s' }} />
                        <span style={{ fontSize: 13, fontWeight: 700, color: COLORS.navy }}>{group.label}</span>
                        <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>
                          {qualityRoot
                            ? `${enabledQualityFamilyCount}/${qualityFamilyCount || 1} families`
                            : `${enabledSections}/${sectionCount} sections`}
                        </span>
                        {partial && <span style={{ fontSize: 10, padding: '2px 6px', borderRadius: 20, background: '#fef3c7', color: '#92400e', fontWeight: 700 }}>Partial</span>}
                      </button>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <button onClick={() => toggleGroupEnabled(group.key, true)} style={{ ...iconBtnStyle, padding: '4px 8px', fontSize: 11 }}>Enable all</button>
                        <button onClick={() => toggleGroupEnabled(group.key, false)} style={{ ...iconBtnStyle, padding: '4px 8px', fontSize: 11 }}>Disable all</button>
                        <ToggleBtn enabled={groupEnabled} onClick={() => toggleGroupEnabled(group.key, !groupEnabled)} />
                      </div>
                    </div>

                    {!isCollapsed && (
                      <div style={{ padding: 12 }}>
                        {visibleSections.map((section) => {
                          const sectionEnabled = accessPersona.navSections.includes(section.id);
                          const visibleSubs = (section.subs || []).filter((sub) => sub.active !== false);
                          return (
                            <div key={section.id} style={{ border: '1px solid #e2e8f0', borderRadius: 10, marginBottom: 10 }}>
                              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', background: '#ffffff' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <section.icon style={{ width: 14, height: 14, color: '#64748b' }} />
                                  <span style={{ fontSize: 12, fontWeight: 700, color: COLORS.navy }}>{section.label}</span>
                                  <span style={{ fontSize: 10, padding: '2px 6px', borderRadius: 12, background: '#eff6ff', color: '#1d4ed8', fontWeight: 700 }}>override</span>
                                </div>
                                <ToggleBtn
                                  enabled={sectionEnabled}
                                  onClick={() => handleToggleSection(adminMarket, accessPersona.id, section.id)}
                                  dataTestId={`section-toggle-${adminMarket}-${accessPersona.id}-${section.id}`}
                                />
                              </div>
                              {visibleSubs.length > 0 && (
                                <div style={{ borderTop: '1px solid #f1f5f9', padding: '8px 12px 10px 28px', opacity: sectionEnabled ? 1 : 0.55 }}>
                                  {visibleSubs.map((sub) => (
                                    <div key={sub.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0' }}>
                                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                                        <sub.icon style={{ width: 12, height: 12, color: '#94a3b8' }} />
                                        <span style={{ fontSize: 12, color: COLORS.slate }}>{sub.label}</span>
                                      </div>
                                      <ToggleBtn
                                        enabled={sectionEnabled && (accessPersona.navSubItems || []).includes(sub.id)}
                                        onClick={() => handleToggleSub(adminMarket, accessPersona.id, sub.id)}
                                        size={24}
                                        dataTestId={`sub-toggle-${adminMarket}-${accessPersona.id}-${sub.id}`}
                                      />
                                    </div>
                                  ))}
                                </div>
                              )}

                              {section.isQuality && (
                                <div style={{ borderTop: '1px solid #f1f5f9', padding: '8px 12px 12px 18px', opacity: sectionEnabled ? 1 : 0.55 }}>
                                  {orderedQualityFamilies.map((familyKey) => {
                                    const familyItems = qualityProgramsByFamily[familyKey] || [];
                                    if (familyItems.length === 0) return null;
                                    const searchValue = accessSearch.trim().toLowerCase();
                                    const visiblePrograms = searchValue
                                      ? familyItems.filter(({ program, groupLabel }) =>
                                        program.label.toLowerCase().includes(searchValue) || groupLabel.toLowerCase().includes(searchValue))
                                      : familyItems;
                                    if (visiblePrograms.length === 0) return null;
                                    const familyProgramIds = familyItems.map(({ program }) => program.id);
                                    const familyEnabledCount = familyProgramIds.filter((id) => accessPersona.qualityPrograms.includes(id)).length;
                                    const familyEnabled = sectionEnabled && familyEnabledCount === familyProgramIds.length && familyProgramIds.length > 0;
                                    const familyPartial = sectionEnabled && familyEnabledCount > 0 && familyEnabledCount < familyProgramIds.length;
                                    const familyCollapsed = collapsedQualityFamilies.has(familyKey);
                                    const familyLabel = QUALITY_PROGRAM_FAMILY_LABELS[familyKey as keyof typeof QUALITY_PROGRAM_FAMILY_LABELS] || familyKey.replace(/_/g, ' ');
                                    return (
                                      <div key={familyKey} style={{ marginBottom: 10, border: '1px solid #e2e8f0', borderRadius: 8, overflow: 'hidden' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, background: '#f8fafc', padding: '6px 8px' }}>
                                          <button
                                            onClick={() => setCollapsedQualityFamilies((prev) => {
                                              const next = new Set(prev);
                                              if (next.has(familyKey)) next.delete(familyKey); else next.add(familyKey);
                                              return next;
                                            })}
                                            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
                                          >
                                            <ChevronRight size={12} color="#64748b" style={{ transform: familyCollapsed ? 'none' : 'rotate(90deg)', transition: 'transform 0.15s' }} />
                                            <span style={{ fontSize: 11, fontWeight: 800, color: '#64748b', textTransform: 'uppercase' }}>
                                              {familyLabel}
                                            </span>
                                            <span style={{ fontSize: 10, color: '#64748b', fontWeight: 700 }}>
                                              {familyEnabledCount}/{familyProgramIds.length}
                                            </span>
                                            {familyPartial && <span style={{ fontSize: 10, padding: '1px 5px', borderRadius: 12, background: '#fef3c7', color: '#92400e', fontWeight: 700 }}>Partial</span>}
                                          </button>
                                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <button onClick={() => toggleQualityFamilyEnabled(familyKey, true)} style={{ ...iconBtnStyle, padding: '3px 6px', fontSize: 10 }}>Enable all</button>
                                            <button onClick={() => toggleQualityFamilyEnabled(familyKey, false)} style={{ ...iconBtnStyle, padding: '3px 6px', fontSize: 10 }}>Disable all</button>
                                            <ToggleBtn enabled={familyEnabled} onClick={() => toggleQualityFamilyEnabled(familyKey, !familyEnabled)} size={24} />
                                          </div>
                                        </div>
                                        {!familyCollapsed && (
                                          <div style={{ padding: '4px 0' }}>
                                            {visiblePrograms.map(({ program }) => (
                                              <div key={program.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 10px 4px 12px' }}>
                                                <span style={{ fontSize: 12, color: COLORS.slate }}>{program.label}</span>
                                                <ToggleBtn
                                                  enabled={sectionEnabled && accessPersona.qualityPrograms.includes(program.id)}
                                                  onClick={() => handleToggleProgram(adminMarket, accessPersona.id, program.id)}
                                                  size={24}
                                                  dataTestId={`program-toggle-${adminMarket}-${accessPersona.id}-${program.id}`}
                                                />
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    );
  }

  type Row =
    | { kind: 'section'; section: typeof navSections[0] }
    | { kind: 'sub'; parentId: string; subId: string; label: string; icon: React.ElementType }
    | { kind: 'quality-group'; parentId: string; group: typeof qualityGroups[0] }
    | { kind: 'quality-program'; parentId: string; groupId: string; programId: string; label: string };

  const rows: Row[] = [];
  for (const section of sectionsForAdminMarket) {
    rows.push({ kind: 'section', section });
    if (collapsed.has(section.id)) continue;
    if (section.isQuality) {
      for (const group of qualityGroups) {
        rows.push({ kind: 'quality-group', parentId: section.id, group });
        for (const prog of group.programs) {
          rows.push({ kind: 'quality-program', parentId: section.id, groupId: group.id, programId: prog.id, label: prog.label });
        }
      }
    } else {
      const sectionSubs = (section.subs || []).filter((item) => item.active !== false);
      for (const sub of sectionSubs) {
        rows.push({ kind: 'sub', parentId: section.id, subId: sub.id, label: sub.label, icon: sub.icon });
      }
    }
  }

  return (
    <div>
      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', padding: 18, marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>Persona Create / Edit</div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => {
                if (!confirmLosePersonaChanges()) return;
                resetPersonaEditor();
              }}
              style={{ ...iconBtnStyle, padding: '6px 12px', fontSize: 12, fontWeight: 600 }}
            >Create</button>
            <button
              onClick={() => {
                if (!confirmLosePersonaChanges()) return;
                setEditorMode('edit');
                setIsPersonaDirty(false);
              }}
              style={{ ...iconBtnStyle, padding: '6px 12px', fontSize: 12, fontWeight: 600 }}
            >Edit</button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '180px 1fr 1fr', gap: 10, marginBottom: 10 }}>
          <AppSelect
            value={editorMarket}
            onChange={(value) => {
              if (!confirmLosePersonaChanges()) return;
              setEditorMarket(value as MarketId);
              setEditorPersonaId('');
              setIsPersonaDirty(false);
            }}
            options={MARKET_IDS.map((market) => ({ value: market, label: MARKET_LABELS[market] }))}
            selectStyle={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12, fontFamily: FONTS.body }}
          />
          {editorMode === 'edit' && (
            <AppSelect
              value={editorPersonaId}
              onChange={(value) => {
                if (!confirmLosePersonaChanges()) return;
                setEditorPersonaId(value);
                setIsPersonaDirty(false);
              }}
              options={[
                { value: '', label: 'Select persona...' },
                ...editorPersonas.map((persona) => ({ value: persona.id, label: persona.title })),
              ]}
              selectStyle={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12, fontFamily: FONTS.body }}
            />
          )}
          <input value={personaTitle} onChange={(e) => { setPersonaTitle(e.target.value); setIsPersonaDirty(true); }} placeholder="Persona title (required)" style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12, fontFamily: FONTS.body }} />
          <input value={personaName} onChange={(e) => { setPersonaName(e.target.value); setIsPersonaDirty(true); }} placeholder="Display name" style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12, fontFamily: FONTS.body }} />
          <input value={personaDescription} onChange={(e) => { setPersonaDescription(e.target.value); setIsPersonaDirty(true); }} placeholder="Description" style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12, fontFamily: FONTS.body }} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 8, marginBottom: 12 }}>
          {sectionsForEditorMarket.map((section) => {
            const enabled = personaSections.includes(section.id);
            return (
              <label key={section.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', border: '1px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', background: enabled ? '#eff6ff' : '#fff' }}>
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={() => {
                    setPersonaSections((prev) => prev.includes(section.id) ? prev.filter((id) => id !== section.id) : [...prev, section.id]);
                    setIsPersonaDirty(true);
                  }}
                />
                <span style={{ fontSize: 12, color: COLORS.navy }}>{section.label}</span>
              </label>
            );
          })}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {isPersonaDirty ? (
            <span style={{ fontSize: 12, fontWeight: 700, color: '#b45309', fontFamily: FONTS.body }}>
              Unsaved persona changes
            </span>
          ) : <span />}
          <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={handleDiscardPersonaChanges}
            disabled={!isPersonaDirty || isSaving}
            style={{
              padding: '8px 14px', borderRadius: 8,
              border: `1px solid ${COLORS.border}`,
              background: !isPersonaDirty || isSaving ? '#f1f5f9' : '#fff',
              color: !isPersonaDirty || isSaving ? '#94a3b8' : COLORS.slate,
              fontSize: 12, fontWeight: 700, fontFamily: FONTS.body,
              cursor: !isPersonaDirty || isSaving ? 'not-allowed' : 'pointer',
            }}
          >
            Discard
          </button>
          <button
            onClick={handleSavePersona}
            disabled={isSaving || !isPersonaDirty || !personaTitle.trim() || !editorMarket || (editorMode === 'edit' && !editorPersonaId)}
            style={{
              padding: '8px 14px', borderRadius: 8, border: 'none',
              background: isSaving || !isPersonaDirty || !personaTitle.trim() || (editorMode === 'edit' && !editorPersonaId) ? '#94a3b8' : '#2563eb',
              color: '#fff', fontSize: 12, fontWeight: 700, fontFamily: FONTS.body,
              cursor: isSaving || !isPersonaDirty || !personaTitle.trim() || (editorMode === 'edit' && !editorPersonaId) ? 'not-allowed' : 'pointer',
            }}
          >
            {isSaving ? 'Saving...' : 'Save Persona'}
          </button>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, color: COLORS.navy, fontFamily: FONTS.head }}>Section Access</div>
          <div style={{ fontSize: 13, color: COLORS.slateLight, marginTop: 2 }}>
            Control which nav sections each persona can access
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {isDirty && (
            <span style={{ fontSize: 12, fontWeight: 700, color: '#b45309', fontFamily: FONTS.body }}>
              Unsaved changes
            </span>
          )}
          <label style={{ fontSize: 13, fontWeight: 600, color: COLORS.navy, fontFamily: FONTS.head }}>Market:</label>
          <AppSelect
            dataTestId="section-access-market-select"
            value={adminMarket}
            onChange={(value) => switchAdminMarket(value as MarketId)}
            options={MARKET_IDS.map((market) => ({ value: market, label: MARKET_LABELS[market] }))}
            selectStyle={{
              padding: '7px 32px 7px 12px', borderRadius: 8, border: `1px solid ${COLORS.border}`,
              fontSize: 13, fontFamily: FONTS.body, fontWeight: 500, color: COLORS.navy,
              background: COLORS.white, cursor: 'pointer',
            }}
          />
          <button
            onClick={handleDiscardAccessChanges}
            disabled={!isDirty || isSaving}
            style={{
              padding: '8px 14px', borderRadius: 8,
              border: `1px solid ${COLORS.border}`,
              background: !isDirty || isSaving ? '#f1f5f9' : '#fff',
              color: !isDirty || isSaving ? '#94a3b8' : COLORS.slate,
              fontSize: 12, fontWeight: 700, fontFamily: FONTS.body,
              cursor: !isDirty || isSaving ? 'not-allowed' : 'pointer',
            }}
          >
            Discard
          </button>
          <button
            data-testid="section-access-save-button"
            onClick={handleSaveAccess}
            disabled={!isDirty || isSaving}
            style={{
              padding: '8px 14px', borderRadius: 8, border: 'none',
              background: !isDirty || isSaving ? '#94a3b8' : '#2563eb',
              color: '#fff', fontSize: 12, fontWeight: 700, fontFamily: FONTS.body,
              cursor: !isDirty || isSaving ? 'not-allowed' : 'pointer',
            }}
          >
            {isSaving ? 'Saving...' : 'Save Access'}
          </button>
        </div>
      </div>

      <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0', overflow: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0, fontSize: 13, fontFamily: FONTS.body }}>
          <thead>
            <tr>
              <th style={{ ...thStyle, position: 'sticky', left: 0, background: '#f8fafc', minWidth: 240, zIndex: 1 }}>
                Section / Component
              </th>
              {personas.map(p => (
                <th key={p.id} style={{ ...thStyle, textAlign: 'center', minWidth: 100 }}>{p.title}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, ri) => {
              if (row.kind === 'section') {
                const SIcon = row.section.icon;
                const isOpen = !collapsed.has(row.section.id);
                const hasSubs = row.section.isQuality ? qualityGroups.length > 0 : !!(row.section.subs && row.section.subs.length > 0);
                return (
                  <tr key={`s-${row.section.id}`} style={{ background: '#eef2f5' }}>
                    <td
                      onClick={() => hasSubs && toggle(row.section.id)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        padding: '10px 14px', fontWeight: 700, color: COLORS.navy,
                        fontFamily: FONTS.head, borderBottom: `1px solid ${COLORS.border}`,
                        position: 'sticky', left: 0, background: '#eef2f5',
                        cursor: hasSubs ? 'pointer' : 'default',
                      }}
                    >
                      {hasSubs && (
                        <ChevronRight size={14} color="#7b8fa0" style={{ transform: isOpen ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s', flexShrink: 0 }} />
                      )}
                      <SIcon style={{ width: 15, height: 15, color: '#7b8fa0' }} />
                      {row.section.label}
                    </td>
                    {personas.map(p => {
                      const enabled = p.navSections.includes(row.section.id);
                      return (
                        <td key={p.id} style={{ textAlign: 'center', padding: '10px 12px', borderBottom: `1px solid ${COLORS.border}`, background: '#eef2f5' }}>
                          <ToggleBtn
                            enabled={enabled}
                            onClick={() => handleToggleSection(adminMarket, p.id, row.section.id)}
                            dataTestId={`section-toggle-${adminMarket}-${p.id}-${row.section.id}`}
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
                  <tr key={`sub-${row.subId}`} style={{ background: ri % 2 === 0 ? '#fff' : '#f8fafc' }}>
                    <td style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '8px 14px 8px 44px', fontWeight: 500, color: COLORS.slate,
                      borderBottom: `1px solid #f1f5f9`, position: 'sticky', left: 0, background: 'inherit',
                    }}>
                      <SubIcon style={{ width: 13, height: 13, color: '#7b8fa0' }} />
                      {row.label}
                    </td>
                    {personas.map(p => {
                      const enabled = (p.navSubItems || []).includes(row.subId);
                      return (
                        <td key={p.id} style={{ textAlign: 'center', padding: '8px 12px', borderBottom: `1px solid #f1f5f9` }}>
                          <ToggleBtn
                            enabled={enabled}
                            onClick={() => handleToggleSub(adminMarket, p.id, row.subId)}
                            size={24}
                            dataTestId={`sub-toggle-${adminMarket}-${p.id}-${row.subId}`}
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
                    <td colSpan={1 + personas.length} style={{
                      padding: '8px 14px 4px 44px', fontWeight: 700, fontSize: 11,
                      color: '#7b8fa0', textTransform: 'uppercase', letterSpacing: '0.5px',
                      fontFamily: FONTS.head, borderBottom: `1px solid #f1f5f9`, background: '#eef2f5',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <GIcon style={{ width: 12, height: 12, color: '#7b8fa0' }} />
                        {row.group.label}
                        <span style={{ fontSize: 11, fontWeight: 500, textTransform: 'none', letterSpacing: 0 }}>
                          ({row.group.programs.length})
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              }

              if (row.kind === 'quality-program') {
                return (
                  <tr key={`qp-${row.programId}`} style={{ background: ri % 2 === 0 ? '#fff' : '#f8fafc' }}>
                    <td style={{
                      padding: '7px 14px 7px 60px', fontWeight: 500, color: COLORS.slate,
                      borderBottom: `1px solid #f1f5f9`, position: 'sticky', left: 0, background: 'inherit', fontSize: 12,
                    }}>
                      {row.label}
                    </td>
                    {personas.map(p => {
                      const enabled = p.qualityPrograms.includes(row.programId);
                      return (
                        <td key={p.id} style={{ textAlign: 'center', padding: '7px 12px', borderBottom: `1px solid #f1f5f9` }}>
                          <ToggleBtn
                            enabled={enabled}
                            onClick={() => handleToggleProgram(adminMarket, p.id, row.programId)}
                            size={24}
                            dataTestId={`program-toggle-${adminMarket}-${p.id}-${row.programId}`}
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
    </div>
  );
}

/* ─── Main AdminPanel ──────────────────────────────────────── */
type Tab = 'users' | 'audit' | 'section-access';

export default function AdminPanel({ onBack }: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<Tab>('users');

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'users', label: 'Users', icon: <Users size={15} /> },
    { id: 'section-access', label: 'Section Access', icon: <Lock size={15} /> },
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
            data-testid="admin-back-button"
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
                data-testid={`admin-tab-${tab.id}`}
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
          {activeTab === 'users' && <UsersTab />}
          {activeTab === 'section-access' && <SectionAccessTab />}
          {activeTab === 'audit' && <AuditTab />}
        </div>
      </div>
    </>
  );
}
