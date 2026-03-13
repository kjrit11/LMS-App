import { api } from '@/lib/api';

export type ConfigType = 'navigation' | 'branding' | 'aiModels' | 'personas' | 'markets' | 'sectionAccess';

const CONFIG_STORAGE_PREFIX = 'ci_config_';

function getStorageKey(type: ConfigType): string {
  return `${CONFIG_STORAGE_PREFIX}${type}`;
}

function isNetworkError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return /fetch|network|failed to fetch|err_connection|err_name_not_resolved|load failed|request failed|http 404|unexpected token|json/i.test(message);
}

function readLocalConfig<T>(type: ConfigType): T | null {
  try {
    const raw = window.localStorage.getItem(getStorageKey(type));
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeLocalConfig(type: ConfigType, data: unknown): Record<string, unknown> {
  const payload = {
    id: `local-${type}`,
    configType: type,
    data,
    updatedAt: new Date().toISOString(),
    updatedBy: 'offline-demo',
    source: 'local-fallback',
  };
  window.localStorage.setItem(getStorageKey(type), JSON.stringify(payload));
  return payload;
}

export const configService = {
  async get(type: ConfigType) {
    try {
      const result = await api.get<Record<string, unknown> | null>(`/api/config?type=${encodeURIComponent(type)}`);
      if (result) writeLocalConfig(type, (result as Record<string, unknown>).data ?? result);
      return result;
    } catch (err) {
      if (!isNetworkError(err)) throw err;
      return readLocalConfig<Record<string, unknown> | null>(type);
    }
  },

  async getAll() {
    try {
      return await api.get<Record<string, unknown>[]>('/api/config');
    } catch (err) {
      if (!isNetworkError(err)) throw err;
      return [];
    }
  },

  async save(type: ConfigType, data: unknown) {
    try {
      const result = await api.put<Record<string, unknown>>(`/api/config?type=${encodeURIComponent(type)}`, { data });
      writeLocalConfig(type, (result as Record<string, unknown>).data ?? data);
      return result;
    } catch (err) {
      if (!isNetworkError(err)) throw err;
      return writeLocalConfig(type, data);
    }
  },
};
