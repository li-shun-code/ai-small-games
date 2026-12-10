export interface LLMProfile {
  id: string;
  name: string;
  baseUrl: string;
  apiKey: string;
  model: string;
  temperature: number;
  maxTokens: number;
}

export interface LLMConfig {
  activeProfileId: string;
  profiles: LLMProfile[];
}

export type LLMErrorCode =
  | 'LLM_NOT_CONFIGURED'
  | 'LLM_AUTH_ERROR'
  | 'LLM_MODEL_NOT_FOUND'
  | 'LLM_RATE_LIMIT'
  | 'LLM_CORS_OR_NETWORK'
  | 'LLM_ABORTED'
  | 'LLM_UNKNOWN';

export class LLMRequestError extends Error {
  code: LLMErrorCode;
  status?: number;
  constructor(code: LLMErrorCode, message: string, status?: number) {
    super(message);
    this.name = 'LLMRequestError';
    this.code = code;
    this.status = status;
  }
}

export interface ChatCompletionMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface GameManifest {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
  requiresAI: boolean;
  supportsOfflineDemo: boolean;
  estimatedTime: string;
  coverImage: string;
  routePath: string;
  status: 'playable' | 'coming_soon';
}
