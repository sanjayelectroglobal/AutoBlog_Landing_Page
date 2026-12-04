import fs from 'fs';
import path from 'path';
import { SeoOverrideRecord } from './schema/pages';
import { DEFAULT_ORGANIZATION_PROFILE, OrganizationProfile } from './schema/site';
import { DEFAULT_BASE_URL } from './schema/config';

export interface SiteOfferSetting {
  name: string;
  price: string;
  priceCurrency: string;
  path: string;
}

export interface SiteSettingsRecord {
  baseUrl: string;
  datePublished: string;
  organization: OrganizationProfile;
  offers: SiteOfferSetting[];
}

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'closed' | 'spam';

export interface LeadEntry {
  id: string;
  name: string;
  email: string;
  mobile: string;
  website: string;
  message: string;
  source: string;
  status: LeadStatus;
  notes: string;
  timestamp: string;
  created_at: string;
  sheetSaved: boolean;
  emailSent: boolean;
  dispatchMethod: string;
}

export interface AdminNotification {
  id: string;
  type: 'lead' | 'seo' | 'system';
  title: string;
  body: string;
  link: string | null;
  read_at: string | null;
  created_at: string;
}

export interface AuditLogEntry {
  id: string;
  actor_email: string;
  action: string;
  entity_type: 'seo' | 'lead' | 'auth' | 'settings';
  entity_key: string;
  changed_fields: string[];
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  restored_from: string | null;
  created_at: string;
}

export type AdminRole = 'owner' | 'admin' | 'marketer';

export interface AdminUserRecord {
  id: string;
  email: string;
  role: AdminRole;
  status: 'approved' | 'pending';
  passwordHash: string;
  created_at: string;
}

const DATA_DIR = path.join(process.cwd(), 'src', 'lib', 'data');
const SEO_OVERRIDES_FILE = path.join(DATA_DIR, 'seo-overrides.json');
const SITE_SETTINGS_FILE = path.join(DATA_DIR, 'site-settings.json');
const ADMIN_USERS_FILE = path.join(DATA_DIR, 'admin-users.json');
const LEADS_LOG_FILE = path.join(DATA_DIR, 'leads-log.json');
const NOTIFICATIONS_FILE = path.join(DATA_DIR, 'notifications.json');
const AUDIT_LOG_FILE = path.join(DATA_DIR, 'audit-log.json');

const DEFAULT_SITE_SETTINGS: SiteSettingsRecord = {
  baseUrl: DEFAULT_BASE_URL,
  datePublished: '2025-12-15',
  organization: DEFAULT_ORGANIZATION_PROFILE,
  offers: [
    { name: 'Starter Plan (5 Blogs / Month)', price: '19', priceCurrency: 'USD', path: '/pricing' },
    { name: 'Growth Plan (30 Blogs / Month)', price: '99', priceCurrency: 'USD', path: '/pricing' },
    { name: 'Scale Plan (60 Blogs / Month)', price: '149', priceCurrency: 'USD', path: '/pricing' },
  ],
};

let memSeo: Record<string, SeoOverrideRecord> = {};
let memSite: SiteSettingsRecord = DEFAULT_SITE_SETTINGS;
let memUsers: AdminUserRecord[] = [];
let memLeads: LeadEntry[] = [];
let memNotifications: AdminNotification[] = [];
let memAudit: AuditLogEntry[] = [];

function safeReadJson<T>(filePath: string, fallback: T): T {
  try {
    if (fs.existsSync(filePath)) {
      const raw = fs.readFileSync(filePath, 'utf-8');
      return JSON.parse(raw) as T;
    }
  } catch {
    // ignore
  }
  return fallback;
}

function safeWriteJson(filePath: string, data: unknown): boolean {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch {
    return false;
  }
}

export function readSiteSettings(): SiteSettingsRecord {
  const disk = safeReadJson<SiteSettingsRecord>(SITE_SETTINGS_FILE, memSite);
  memSite = disk;
  return disk;
}

export function saveSiteSettings(
  patch: Omit<Partial<SiteSettingsRecord>, 'organization'> & { organization?: Partial<OrganizationProfile> },
  actorEmail = 'admin@autoblog.in'
): { persistedToDisk: boolean; settings: SiteSettingsRecord } {
  const prev = readSiteSettings();
  const next: SiteSettingsRecord = {
    ...prev,
    ...patch,
    organization: {
      ...prev.organization,
      ...(patch.organization || {}),
      founder: {
        ...prev.organization.founder,
        ...(patch.organization?.founder || {}),
      },
      address: {
        ...prev.organization.address,
        ...(patch.organization?.address || {}),
      },
    },
  };
  memSite = next;
  const persistedToDisk = safeWriteJson(SITE_SETTINGS_FILE, next);

  recordAuditEvent({
    actor_email: actorEmail,
    action: 'update',
    entity_type: 'settings',
    entity_key: 'site-settings',
    changed_fields: Object.keys(patch),
    before: prev as unknown as Record<string, unknown>,
    after: next as unknown as Record<string, unknown>,
  });

  return { persistedToDisk, settings: next };
}

export function readAdminUsers(): AdminUserRecord[] {
  const disk = safeReadJson<AdminUserRecord[]>(ADMIN_USERS_FILE, memUsers);
  memUsers = disk;
  return disk;
}

export function saveAdminUsersList(users: AdminUserRecord[]): boolean {
  memUsers = users;
  return safeWriteJson(ADMIN_USERS_FILE, users);
}

export function readSeoOverrides(): Record<string, SeoOverrideRecord> {
  const disk = safeReadJson<Record<string, SeoOverrideRecord>>(SEO_OVERRIDES_FILE, memSeo);
  memSeo = disk;
  return disk;
}

export function saveSeoOverride(
  pageKey: string,
  record: SeoOverrideRecord,
  actorEmail = 'admin@autoblog.in'
): { persistedToDisk: boolean; overrides: Record<string, SeoOverrideRecord> } {
  const current = readSeoOverrides();
  const prev = current[pageKey] || {};
  const next = { ...prev, ...record };
  const updated = { ...current, [pageKey]: next };
  memSeo = updated;
  const persistedToDisk = safeWriteJson(SEO_OVERRIDES_FILE, updated);

  const changedFields = Object.keys(record).filter(
    (k) => (record as any)[k] !== undefined && JSON.stringify((prev as any)[k]) !== JSON.stringify((next as any)[k])
  );
  if (changedFields.length > 0) {
    recordAuditEvent({
      actor_email: actorEmail,
      action: 'update',
      entity_type: 'seo',
      entity_key: pageKey,
      changed_fields: changedFields,
      before: prev as Record<string, unknown>,
      after: next as Record<string, unknown>,
    });
  }

  return { persistedToDisk, overrides: updated };
}

export function readLeadsLog(): LeadEntry[] {
  const disk = safeReadJson<LeadEntry[]>(LEADS_LOG_FILE, memLeads);
  memLeads = disk.map((l) => ({
    ...l,
    status: l.status || 'new',
    notes: l.notes || '',
    source: l.source || 'contact',
    created_at: l.created_at || new Date().toISOString(),
  }));
  return memLeads;
}

export function recordLeadSubmission(
  entry: Omit<LeadEntry, 'id' | 'status' | 'notes' | 'source' | 'created_at'> & { source?: string }
): void {
  const nowIso = new Date().toISOString();
  const fullEntry: LeadEntry = {
    id: `lead_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: entry.name,
    email: entry.email,
    mobile: entry.mobile,
    website: entry.website,
    message: entry.message,
    source: entry.source || 'contact',
    status: 'new',
    notes: '',
    timestamp: entry.timestamp,
    created_at: nowIso,
    sheetSaved: entry.sheetSaved,
    emailSent: entry.emailSent,
    dispatchMethod: entry.dispatchMethod,
  };

  const existing = readLeadsLog();
  const updated = [fullEntry, ...existing].slice(0, 300);
  memLeads = updated;
  safeWriteJson(LEADS_LOG_FILE, updated);

  addNotification({
    type: 'lead',
    title: `New lead from ${entry.name}`,
    body: `${entry.email} · ${entry.mobile}`,
    link: '/admin/leads',
  });
}

export function updateLeadEntry(
  id: string,
  patch: Partial<Pick<LeadEntry, 'status' | 'notes'>>,
  actorEmail = 'admin@autoblog.in'
): LeadEntry | null {
  const leads = readLeadsLog();
  const idx = leads.findIndex((l) => l.id === id);
  if (idx === -1) return null;

  const prev = leads[idx];
  const next: LeadEntry = {
    ...prev,
    ...(patch.status ? { status: patch.status } : {}),
    ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
  };

  const updated = [...leads];
  updated[idx] = next;
  memLeads = updated;
  safeWriteJson(LEADS_LOG_FILE, updated);

  recordAuditEvent({
    actor_email: actorEmail,
    action: 'update',
    entity_type: 'lead',
    entity_key: prev.email,
    changed_fields: Object.keys(patch),
    before: { status: prev.status, notes: prev.notes },
    after: { status: next.status, notes: next.notes },
  });

  return next;
}

export function readNotifications(): AdminNotification[] {
  const disk = safeReadJson<AdminNotification[]>(NOTIFICATIONS_FILE, memNotifications);
  memNotifications = disk;
  return disk;
}

export function addNotification(
  input: Omit<AdminNotification, 'id' | 'read_at' | 'created_at'>
): void {
  const list = readNotifications();
  const item: AdminNotification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    ...input,
    read_at: null,
    created_at: new Date().toISOString(),
  };
  const updated = [item, ...list].slice(0, 50);
  memNotifications = updated;
  safeWriteJson(NOTIFICATIONS_FILE, updated);
}

export function markNotificationsRead(id?: string): void {
  const now = new Date().toISOString();
  const updated = readNotifications().map((n) =>
    !id || n.id === id ? { ...n, read_at: n.read_at || now } : n
  );
  memNotifications = updated;
  safeWriteJson(NOTIFICATIONS_FILE, updated);
}

export function readAuditLog(): AuditLogEntry[] {
  const disk = safeReadJson<AuditLogEntry[]>(AUDIT_LOG_FILE, memAudit);
  memAudit = disk;
  return disk;
}

export function recordAuditEvent(
  input: Omit<AuditLogEntry, 'id' | 'restored_from' | 'created_at'> & { restored_from?: string | null }
): AuditLogEntry {
  const list = readAuditLog();
  const entry: AuditLogEntry = {
    id: `aud_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    actor_email: input.actor_email,
    action: input.action,
    entity_type: input.entity_type,
    entity_key: input.entity_key,
    changed_fields: input.changed_fields,
    before: input.before,
    after: input.after,
    restored_from: input.restored_from ?? null,
    created_at: new Date().toISOString(),
  };
  const updated = [entry, ...list].slice(0, 300);
  memAudit = updated;
  safeWriteJson(AUDIT_LOG_FILE, updated);
  return entry;
}

export function restoreAuditEntry(id: string, actorEmail: string): { ok: boolean; message: string } {
  const list = readAuditLog();
  const target = list.find((e) => e.id === id);
  if (!target) return { ok: false, message: 'Audit entry not found.' };
  if (target.entity_type !== 'seo' || !target.before) {
    return { ok: false, message: 'Only SEO changes with a saved before-snapshot can be restored.' };
  }

  const current = readSeoOverrides();
  const prevSnapshot = target.before as SeoOverrideRecord;
  const updated = { ...current, [target.entity_key]: prevSnapshot };
  memSeo = updated;
  safeWriteJson(SEO_OVERRIDES_FILE, updated);

  recordAuditEvent({
    actor_email: actorEmail,
    action: 'restore',
    entity_type: 'seo',
    entity_key: target.entity_key,
    changed_fields: Object.keys(prevSnapshot),
    before: target.after,
    after: target.before,
    restored_from: target.id,
  });

  return { ok: true, message: `Restored SEO metadata for "${target.entity_key}".` };
}
