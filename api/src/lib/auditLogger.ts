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
  timestamp: string;
  sessionId: string | null;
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
  sessionId?: string | null;
}

/**
 * Write an audit log entry. Fire-and-forget — never throws.
 * Logs errors to console only so main operations are not affected.
 */
export async function writeAuditLog(params: WriteAuditParams): Promise<void> {
  try {
    const container = getContainer(CONTAINERS.AUDITLOG);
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
      previousValue: params.previousValue ?? null,
      newValue: params.newValue ?? null,
      ipAddress: params.ipAddress ?? null,
      userAgent: params.userAgent ?? null,
      timestamp: new Date().toISOString(),
      sessionId: params.sessionId ?? null,
    };
    await container.items.create(entry);
  } catch (err) {
    console.error('Audit log write failed:', (err as Error).message);
  }
}

/** Helper to extract IP and user-agent from request headers */
export function getRequestMeta(request: { headers: { get(name: string): string | null } }) {
  return {
    ipAddress: request.headers.get('x-forwarded-for') || request.headers.get('x-client-ip') || null,
    userAgent: request.headers.get('user-agent') || null,
  };
}
