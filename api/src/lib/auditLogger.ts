import { v4 as uuidv4 } from 'uuid';
import { getContainer, CONTAINERS } from './cosmosClient';

/* ═══════════════════════════════════════════════════════════════
   AUDIT LOGGER — Fire-and-forget audit trail writer
   ═══════════════════════════════════════════════════════════════ */

export interface AuditEntry {
  id: string;
  performedBy: string;
  performedByName: string;
  role: string;
  action: string;
  entity: string;
  entityId: string;
  memberId: string | null;
  memberName: string | null;
  previousValue: Record<string, unknown> | null;
  newValue: Record<string, unknown> | null;
  ipAddress: string | null;
  userAgent: string | null;
  device: string | null;
  timestamp: string;
  sessionId: string | null;
  loginTime: string | null;
  logoutTime: string | null;
  sessionDuration: string | null;
  sessionDurationSeconds: number | null;
  sessionStatus: 'active' | 'completed' | 'expired' | null;
  sessionExpiresAt: string | null;
}

/** Action code constants */
export const AUDIT_ACTIONS = {
  // Auth
  USER_LOGIN: 'USER_LOGIN',
  USER_LOGOUT: 'USER_LOGOUT',
  USER_REGISTERED: 'USER_REGISTERED',

  // User management
  USER_CREATED: 'USER_CREATED',
  USER_UPDATED: 'USER_UPDATED',
  USER_ROLE_CHANGED: 'USER_ROLE_CHANGED',
  USER_DEACTIVATED: 'USER_DEACTIVATED',
  USER_DELETED: 'USER_DELETED',

  // Patient
  CREATE_PATIENT: 'CREATE_PATIENT',
  UPDATE_PATIENT: 'UPDATE_PATIENT',
  DELETE_PATIENT: 'DELETE_PATIENT',

  // Assessment
  CREATE_ASSESSMENT: 'CREATE_ASSESSMENT',
  UPDATE_ASSESSMENT: 'UPDATE_ASSESSMENT',
  DELETE_ASSESSMENT: 'DELETE_ASSESSMENT',
  CREATE_ASSESSMENT_PLAN: 'CREATE_ASSESSMENT_PLAN',
  UPDATE_ASSESSMENT_PLAN: 'UPDATE_ASSESSMENT_PLAN',
  DELETE_ASSESSMENT_PLAN: 'DELETE_ASSESSMENT_PLAN',

  // Care Plan
  CREATE_CAREPLAN: 'CREATE_CAREPLAN',
  UPDATE_CAREPLAN: 'UPDATE_CAREPLAN',
  DELETE_CAREPLAN: 'DELETE_CAREPLAN',

  // Care Gap
  CREATE_CAREGAP: 'CREATE_CAREGAP',
  UPDATE_CAREGAP: 'UPDATE_CAREGAP',
  CLOSE_CAREGAP: 'CLOSE_CAREGAP',

  // Note
  CREATE_NOTE: 'CREATE_NOTE',
  UPDATE_NOTE: 'UPDATE_NOTE',
  DELETE_NOTE: 'DELETE_NOTE',

  // Outreach
  CREATE_OUTREACH: 'CREATE_OUTREACH',
  UPDATE_OUTREACH: 'UPDATE_OUTREACH',
  DELETE_OUTREACH: 'DELETE_OUTREACH',

  // Referral
  CREATE_REFERRAL: 'CREATE_REFERRAL',
  UPDATE_REFERRAL: 'UPDATE_REFERRAL',
  DELETE_REFERRAL: 'DELETE_REFERRAL',

  // Admin
  ADMIN_VIEW_AUDIT_LOG: 'ADMIN_VIEW_AUDIT_LOG',
  ADMIN_VIEW_USERS: 'ADMIN_VIEW_USERS',
  ADMIN_EXPORT_AUDIT_LOG: 'ADMIN_EXPORT_AUDIT_LOG',
  ADMIN_UPDATE_SECTION_ACCESS: 'ADMIN_UPDATE_SECTION_ACCESS',
  ADMIN_UPDATE_SETTINGS: 'ADMIN_UPDATE_SETTINGS',
  UPSERT_WORKFLOW_ENTITY: 'UPSERT_WORKFLOW_ENTITY',
  VIEW_WORKFLOW_ENTITY: 'VIEW_WORKFLOW_ENTITY',
} as const;

export type AuditAction = typeof AUDIT_ACTIONS[keyof typeof AUDIT_ACTIONS];

interface WriteAuditParams {
  performedBy: string;
  performedByName: string;
  role: string;
  action: AuditAction;
  entity: string;
  entityId?: string;
  memberId?: string | null;
  memberName?: string | null;
  previousValue?: Record<string, unknown> | null;
  newValue?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  device?: string | null;
  sessionId?: string | null;
  loginTime?: string | null;
  logoutTime?: string | null;
  sessionDuration?: string | null;
  sessionDurationSeconds?: number | null;
  sessionStatus?: 'active' | 'completed' | 'expired' | null;
  sessionExpiresAt?: string | null;
}

const SENSITIVE_DETAIL_KEYS = /password|passwordhash|token|secret|ssn|dob|mrn|membername|phone|address/i;

function sanitizeDetails(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sanitizeDetails);
  if (!value || typeof value !== 'object') return value;

  const src = value as Record<string, unknown>;
  const out: Record<string, unknown> = {};

  for (const [key, fieldValue] of Object.entries(src)) {
    if (SENSITIVE_DETAIL_KEYS.test(key)) {
      out[key] = '[redacted]';
      continue;
    }
    out[key] = sanitizeDetails(fieldValue);
  }
  return out;
}

/**
 * Write an audit log entry. Fire-and-forget — never throws.
 * Logs errors to console only so main operations are not affected.
 */
export async function writeAuditLog(params: WriteAuditParams): Promise<void> {
  try {
    const container = getContainer(CONTAINERS.AUDITLOG);
    const now = new Date().toISOString();
    const entry: AuditEntry = {
      id: uuidv4(),
      performedBy: params.performedBy,
      performedByName: params.performedByName,
      role: params.role,
      action: params.action,
      entity: params.entity,
      entityId: params.entityId ?? '',
      memberId: params.memberId ?? null,
      memberName: params.memberName ?? null,
      previousValue: (sanitizeDetails(params.previousValue ?? null) as Record<string, unknown> | null),
      newValue: (sanitizeDetails(params.newValue ?? null) as Record<string, unknown> | null),
      ipAddress: params.ipAddress ?? null,
      userAgent: params.userAgent ?? null,
      device: params.device ?? params.userAgent ?? null,
      timestamp: now,
      sessionId: params.sessionId ?? null,
      loginTime: params.loginTime ?? (params.action === AUDIT_ACTIONS.USER_LOGIN ? now : null),
      logoutTime: params.logoutTime ?? null,
      sessionDuration: params.sessionDuration ?? null,
      sessionDurationSeconds: params.sessionDurationSeconds ?? null,
      sessionStatus: params.sessionStatus ?? (params.action === AUDIT_ACTIONS.USER_LOGIN ? 'active' : null),
      sessionExpiresAt: params.sessionExpiresAt ?? null,
    };
    await container.items.create(entry);
  } catch (err) {
    console.error('Audit log write failed:', (err as Error).message);
  }
}

function formatSessionDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

async function updateSessionRecord(
  sessionId: string,
  status: 'completed' | 'expired',
  endedAtIso: string,
): Promise<void> {
  const container = getContainer(CONTAINERS.AUDITLOG);
  const { resources } = await container.items
    .query({
      query: `
        SELECT TOP 1 * FROM c
        WHERE c.sessionId = @sessionId
          AND c.action = @action
          AND c.sessionStatus = "active"
        ORDER BY c.timestamp DESC
      `,
      parameters: [
        { name: '@sessionId', value: sessionId },
        { name: '@action', value: AUDIT_ACTIONS.USER_LOGIN },
      ],
    })
    .fetchAll();

  const activeSession = resources[0] as AuditEntry | undefined;
  if (!activeSession) return;

  const loginTimeMs = Date.parse(activeSession.loginTime || activeSession.timestamp);
  const logoutTimeMs = Date.parse(endedAtIso);
  const durationSeconds = Number.isFinite(loginTimeMs) && Number.isFinite(logoutTimeMs)
    ? Math.max(0, Math.round((logoutTimeMs - loginTimeMs) / 1000))
    : 0;

  const updated: AuditEntry = {
    ...activeSession,
    logoutTime: endedAtIso,
    sessionDurationSeconds: durationSeconds,
    sessionDuration: formatSessionDuration(durationSeconds),
    sessionStatus: status,
    timestamp: activeSession.timestamp || endedAtIso,
  };

  await container.item(activeSession.id, activeSession.id).replace(updated);
}

export async function completeAuditSession(sessionId: string, endedAtIso = new Date().toISOString()): Promise<void> {
  try {
    await updateSessionRecord(sessionId, 'completed', endedAtIso);
  } catch (err) {
    console.error('Audit session completion failed:', (err as Error).message);
  }
}

export async function expireAuditSession(sessionId: string, endedAtIso: string): Promise<void> {
  try {
    await updateSessionRecord(sessionId, 'expired', endedAtIso);
  } catch (err) {
    console.error('Audit session expiration update failed:', (err as Error).message);
  }
}

/** Helper to extract IP and user-agent from request headers */
export function getRequestMeta(request: { headers: { get(name: string): string | null } }) {
  return {
    ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-client-ip') || null,
    userAgent: request.headers.get('user-agent') || null,
  };
}

export const logAuditEvent = writeAuditLog;
