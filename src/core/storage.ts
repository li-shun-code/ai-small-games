import type { LLMConfig, LLMProfile } from './types';

const LLM_CONFIG_KEY = 'ai_games:llm_config:v1';
const DB_NAME = 'ai_small_games_db';
const DB_VERSION = 1;
const STORE_SAVES = 'save_slots';

export const DEFAULT_LLM_PROFILES: LLMProfile[] = [
  {
    id: 'deepseek',
    name: 'DeepSeek 官方',
    baseUrl: 'https://api.deepseek.com/v1',
    apiKey: '',
    model: 'deepseek-chat',
    temperature: 0.85,
    maxTokens: 1200,
  },
  {
    id: 'siliconflow',
    name: 'SiliconFlow (硅基流动)',
    baseUrl: 'https://api.siliconflow.cn/v1',
    apiKey: '',
    model: 'Qwen/Qwen2.5-72B-Instruct',
    temperature: 0.85,
    maxTokens: 1200,
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    apiKey: '',
    model: 'google/gemini-2.5-flash',
    temperature: 0.85,
    maxTokens: 1200,
  },
  {
    id: 'ollama',
    name: '本地 Ollama',
    baseUrl: 'http://localhost:11434/v1',
    apiKey: '',
    model: 'qwen2.5:14b',
    temperature: 0.85,
    maxTokens: 1200,
  },
];

export function loadLLMConfig(): LLMConfig {
  try {
    const raw = localStorage.getItem(LLM_CONFIG_KEY);
    if (!raw) {
      return { activeProfileId: 'deepseek', profiles: DEFAULT_LLM_PROFILES };
    }
    const parsed = JSON.parse(raw) as LLMConfig;
    if (!parsed.profiles?.length) {
      return { activeProfileId: 'deepseek', profiles: DEFAULT_LLM_PROFILES };
    }
    return parsed;
  } catch {
    return { activeProfileId: 'deepseek', profiles: DEFAULT_LLM_PROFILES };
  }
}

export function saveLLMConfig(config: LLMConfig): void {
  localStorage.setItem(LLM_CONFIG_KEY, JSON.stringify(config));
}

export function getActiveLLMProfile(config?: LLMConfig): LLMProfile {
  const cfg = config ?? loadLLMConfig();
  return cfg.profiles.find((p) => p.id === cfg.activeProfileId) ?? cfg.profiles[0];
}

export function isLLMConfigured(profile?: LLMProfile): boolean {
  const p = profile ?? getActiveLLMProfile();
  if (!p.baseUrl.trim() || !p.model.trim()) return false;
  const isLocal = p.baseUrl.includes('localhost') || p.baseUrl.includes('127.0.0.1');
  return isLocal || p.apiKey.trim().length > 0;
}

const SAVE_MIRROR_KEY = 'ai_games:save_slots_mirror:v1';
const SAVE_TOMBSTONE_KEY = 'ai_games:save_tombstones:v1';
export const SAVE_SCHEMA_VERSION = 2;

export interface SaveWriteResult {
  ok: boolean;
  mirrorSaved: boolean;
  idbSaved: boolean;
  error?: string;
}

// IndexedDB 多槽位存档仓库 + localStorage 同步镜像 + 删除墓碑三保险，防止丢档或已删存档复活
function hasLocalStorage(): boolean {
  return typeof localStorage !== 'undefined';
}

function readTombstones(): Record<string, number> {
  if (!hasLocalStorage()) return {};
  try {
    const raw = localStorage.getItem(SAVE_TOMBSTONE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, number>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeTombstones(map: Record<string, number>): void {
  if (!hasLocalStorage()) return;
  try {
    const entries = Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 200);
    localStorage.setItem(SAVE_TOMBSTONE_KEY, JSON.stringify(Object.fromEntries(entries)));
  } catch {
    // 忽略配额异常
  }
}

function isTombstoned(id: string, updatedAt: number, tombstones: Record<string, number>): boolean {
  const deletedAt = tombstones[id];
  return typeof deletedAt === 'number' && updatedAt <= deletedAt;
}

function readMirrorMap(): Record<string, SaveSlotRecord<unknown>> {
  if (!hasLocalStorage()) return {};
  try {
    const raw = localStorage.getItem(SAVE_MIRROR_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, SaveSlotRecord<unknown>>;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeMirrorMap(map: Record<string, SaveSlotRecord<unknown>>): boolean {
  if (!hasLocalStorage()) return false;
  try {
    localStorage.setItem(SAVE_MIRROR_KEY, JSON.stringify(map));
    return true;
  } catch {
    try {
      const sorted = Object.values(map)
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .slice(0, 4);
      const compact: Record<string, SaveSlotRecord<unknown>> = {};
      for (const item of sorted) compact[item.id] = item;
      localStorage.setItem(SAVE_MIRROR_KEY, JSON.stringify(compact));
      return true;
    } catch {
      return false;
    }
  }
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_SAVES)) {
        const store = db.createObjectStore(STORE_SAVES, { keyPath: 'id' });
        store.createIndex('gameId', 'gameId', { unique: false });
        store.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export interface SaveSlotRecord<T = unknown> {
  id: string;
  gameId: string;
  slotId: string;
  title: string;
  summary: string;
  updatedAt: number;
  schemaVersion?: number;
  data: T;
}

/** 同步写入 localStorage 镜像，用于页面关闭/切换后台瞬间防丢档 */
export function putSaveSlotSync<T>(record: SaveSlotRecord<T>): boolean {
  const stamped: SaveSlotRecord<T> = {
    ...record,
    schemaVersion: record.schemaVersion ?? SAVE_SCHEMA_VERSION,
  };
  const tombstones = readTombstones();
  if (stamped.id in tombstones) {
    delete tombstones[stamped.id];
    writeTombstones(tombstones);
  }
  const map = readMirrorMap();
  map[stamped.id] = stamped as SaveSlotRecord<unknown>;
  return writeMirrorMap(map);
}

export async function putSaveSlot<T>(record: SaveSlotRecord<T>): Promise<SaveWriteResult> {
  const stamped: SaveSlotRecord<T> = {
    ...record,
    schemaVersion: record.schemaVersion ?? SAVE_SCHEMA_VERSION,
  };
  const mirrorSaved = putSaveSlotSync(stamped);
  let idbSaved = false;
  let error: string | undefined;
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readwrite');
      tx.objectStore(STORE_SAVES).put(stamped);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    idbSaved = true;
  } catch (err) {
    error = err instanceof Error ? err.message : 'IndexedDB write failed';
  }
  return { ok: mirrorSaved || idbSaved, mirrorSaved, idbSaved, error };
}

export async function getSaveSlot<T>(id: string): Promise<SaveSlotRecord<T> | null> {
  const tombstones = readTombstones();
  const rawMirror = (readMirrorMap()[id] as SaveSlotRecord<T> | undefined) ?? null;
  const mirrorRec = rawMirror && !isTombstoned(id, rawMirror.updatedAt, tombstones) ? rawMirror : null;
  let idbRec: SaveSlotRecord<T> | null = null;
  try {
    const db = await openDB();
    const rawIdb = await new Promise<SaveSlotRecord<T> | null>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readonly');
      const req = tx.objectStore(STORE_SAVES).get(id);
      req.onsuccess = () => resolve((req.result as SaveSlotRecord<T>) ?? null);
      req.onerror = () => reject(req.error);
    });
    if (rawIdb && !isTombstoned(id, rawIdb.updatedAt, tombstones)) {
      idbRec = rawIdb;
    }
  } catch {
    idbRec = null;
  }

  if (idbRec && mirrorRec) {
    return mirrorRec.updatedAt >= idbRec.updatedAt ? mirrorRec : idbRec;
  }
  return mirrorRec ?? idbRec ?? null;
}

export async function listGameSaveSlots<T>(gameId: string): Promise<SaveSlotRecord<T>[]> {
  const tombstones = readTombstones();
  const merged = new Map<string, SaveSlotRecord<T>>();

  for (const rec of Object.values(readMirrorMap())) {
    if (rec.gameId === gameId && !isTombstoned(rec.id, rec.updatedAt, tombstones)) {
      merged.set(rec.id, rec as SaveSlotRecord<T>);
    }
  }

  try {
    const db = await openDB();
    const idbList = await new Promise<SaveSlotRecord<T>[]>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readonly');
      const idx = tx.objectStore(STORE_SAVES).index('gameId');
      const req = idx.getAll(gameId);
      req.onsuccess = () => resolve((req.result as SaveSlotRecord<T>[]) ?? []);
      req.onerror = () => reject(req.error);
    });
    for (const rec of idbList) {
      if (isTombstoned(rec.id, rec.updatedAt, tombstones)) continue;
      const prev = merged.get(rec.id);
      if (!prev || rec.updatedAt > prev.updatedAt) {
        merged.set(rec.id, rec);
      }
    }
  } catch {
    // 仅使用 localStorage 镜像结果
  }

  return Array.from(merged.values()).sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function deleteSaveSlot(id: string): Promise<void> {
  const tombstones = readTombstones();
  tombstones[id] = Date.now();
  writeTombstones(tombstones);

  const map = readMirrorMap();
  if (id in map) {
    delete map[id];
    writeMirrorMap(map);
  }
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SAVES, 'readwrite');
      tx.objectStore(STORE_SAVES).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // 墓碑已落盘，忽略 IndexedDB 异常
  }
}

export interface SaveExportBundle<T = unknown> {
  format: 'ai-small-games-save-bundle';
  schemaVersion: number;
  gameId: string;
  exportedAt: number;
  slots: SaveSlotRecord<T>[];
}

export async function exportGameSavesJson<T>(gameId: string): Promise<string> {
  const slots = await listGameSaveSlots<T>(gameId);
  const bundle: SaveExportBundle<T> = {
    format: 'ai-small-games-save-bundle',
    schemaVersion: SAVE_SCHEMA_VERSION,
    gameId,
    exportedAt: Date.now(),
    slots,
  };
  return JSON.stringify(bundle, null, 2);
}

export async function importGameSavesJson<T>(
  gameId: string,
  jsonText: string,
): Promise<{ imported: number; skipped: number; error?: string }> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { imported: 0, skipped: 0, error: '存档文件不是有效的 JSON 格式' };
  }

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    (parsed as SaveExportBundle<T>).format !== 'ai-small-games-save-bundle' ||
    !Array.isArray((parsed as SaveExportBundle<T>).slots)
  ) {
    return { imported: 0, skipped: 0, error: '存档文件格式不匹配，请选择从本游戏导出的 JSON 文件' };
  }

  const bundle = parsed as SaveExportBundle<T>;
  let imported = 0;
  let skipped = 0;
  const now = Date.now();

  for (const slot of bundle.slots) {
    if (!slot || typeof slot.slotId !== 'string' || !slot.data) {
      skipped += 1;
      continue;
    }
    const normalizedId = `${gameId}:${slot.slotId}`;
    await putSaveSlot<T>({
      ...slot,
      id: normalizedId,
      gameId,
      updatedAt: Math.max(typeof slot.updatedAt === 'number' ? slot.updatedAt : now, now),
      schemaVersion: SAVE_SCHEMA_VERSION,
    });
    imported += 1;
  }

  return { imported, skipped };
}
