import { create } from 'zustand';
import {
  getActiveLLMProfile,
  isLLMConfigured,
  loadLLMConfig,
  saveLLMConfig,
} from '@/core/storage';
import type { LLMConfig, LLMProfile } from '@/core/types';

interface LLMStoreState {
  config: LLMConfig;
  dialogOpen: boolean;
  setDialogOpen: (open: boolean) => void;
  setActiveProfile: (id: string) => void;
  updateProfile: (id: string, patch: Partial<LLMProfile>) => void;
  addCustomProfile: () => void;
  removeProfile: (id: string) => void;
  getActiveProfile: () => LLMProfile;
  isConfigured: () => boolean;
}

export const useLLMStore = create<LLMStoreState>((set, get) => ({
  config: loadLLMConfig(),
  dialogOpen: false,
  setDialogOpen: (open) => set({ dialogOpen: open }),
  setActiveProfile: (id) => {
    const next: LLMConfig = { ...get().config, activeProfileId: id };
    saveLLMConfig(next);
    set({ config: next });
  },
  updateProfile: (id, patch) => {
    const cfg = get().config;
    const next: LLMConfig = {
      ...cfg,
      profiles: cfg.profiles.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    };
    saveLLMConfig(next);
    set({ config: next });
  },
  addCustomProfile: () => {
    const cfg = get().config;
    const id = `custom_${Date.now()}`;
    const newProfile: LLMProfile = {
      id,
      name: `自定义模型 ${cfg.profiles.length + 1}`,
      baseUrl: 'https://api.openai.com/v1',
      apiKey: '',
      model: 'gpt-4o-mini',
      temperature: 0.85,
      maxTokens: 1200,
    };
    const next: LLMConfig = {
      activeProfileId: id,
      profiles: [...cfg.profiles, newProfile],
    };
    saveLLMConfig(next);
    set({ config: next });
  },
  removeProfile: (id) => {
    const cfg = get().config;
    if (cfg.profiles.length <= 1) return;
    const profiles = cfg.profiles.filter((p) => p.id !== id);
    const activeProfileId = cfg.activeProfileId === id ? profiles[0].id : cfg.activeProfileId;
    const next: LLMConfig = { activeProfileId, profiles };
    saveLLMConfig(next);
    set({ config: next });
  },
  getActiveProfile: () => getActiveLLMProfile(get().config),
  isConfigured: () => isLLMConfigured(getActiveLLMProfile(get().config)),
}));
