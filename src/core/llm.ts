import { getActiveLLMProfile, isLLMConfigured } from './storage';
import {
  LLMRequestError,
  type ChatCompletionMessage,
  type LLMProfile,
} from './types';

function normalizeEndpoint(baseUrl: string): string {
  const cleaned = baseUrl.trim().replace(/\/+$/, '');
  if (cleaned.endsWith('/chat/completions')) return cleaned;
  return `${cleaned}/chat/completions`;
}

export interface StreamOptions {
  messages: ChatCompletionMessage[];
  profile?: LLMProfile;
  signal?: AbortSignal;
  onToken?: (fullVisibleText: string) => void;
  hideAfterMarker?: string;
}

/**
 * OpenAI 兼容流式请求器（含合帧节流与错误码归类）
 */
export async function streamChatCompletion(options: StreamOptions): Promise<string> {
  const profile = options.profile ?? getActiveLLMProfile();
  if (!isLLMConfigured(profile)) {
    throw new LLMRequestError(
      'LLM_NOT_CONFIGURED',
      '尚未配置本地模型，请点击右上角「模型配置」填写 Base URL、API Key 与模型名。',
    );
  }

  const endpoint = normalizeEndpoint(profile.baseUrl);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (profile.apiKey.trim()) {
    headers.Authorization = `Bearer ${profile.apiKey.trim()}`;
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers,
      signal: options.signal,
      body: JSON.stringify({
        model: profile.model.trim(),
        messages: options.messages,
        temperature: profile.temperature,
        max_tokens: profile.maxTokens,
        stream: true,
      }),
    });
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') {
      throw new LLMRequestError('LLM_ABORTED', '已中止生成。');
    }
    throw new LLMRequestError(
      'LLM_CORS_OR_NETWORK',
      '网络请求失败，可能是网络断开或目标接口未开启浏览器 CORS 跨域（本地 Ollama 请设置环境变量 OLLAMA_ORIGINS="*" 后重启）。',
    );
  }

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new LLMRequestError('LLM_AUTH_ERROR', 'API Key 无效或权限不足，请检查密钥与余额。', response.status);
    }
    if (response.status === 404) {
      throw new LLMRequestError('LLM_MODEL_NOT_FOUND', '接口路径或模型名不存在，请确认 Base URL 是否包含 /v1。', response.status);
    }
    if (response.status === 429) {
      throw new LLMRequestError('LLM_RATE_LIMIT', '请求触发限流，请稍后重试或切换其他模型预设。', response.status);
    }
    const errText = await response.text().catch(() => '');
    throw new LLMRequestError(
      'LLM_UNKNOWN',
      `模型服务返回错误 (${response.status})${errText ? `: ${errText.slice(0, 120)}` : ''}`,
      response.status,
    );
  }

  const reader = response.body?.getReader();
  if (!reader) {
    const json = await response.json();
    return json?.choices?.[0]?.message?.content ?? '';
  }

  const decoder = new TextDecoder('utf-8');
  let buffer = '';
  let fullText = '';
  let lastEmit = 0;

  const emitVisible = (force = false) => {
    if (!options.onToken) return;
    const now = performance.now();
    if (!force && now - lastEmit < 40) return;
    lastEmit = now;
    let visible = fullText;
    if (options.hideAfterMarker) {
      const idx = visible.indexOf(options.hideAfterMarker);
      if (idx !== -1) {
        visible = visible.slice(0, idx);
      } else {
        // 避免末尾出现半截分隔符闪烁
        const partialIdx = visible.lastIndexOf('<<<');
        if (partialIdx !== -1 && visible.length - partialIdx < 20) {
          visible = visible.slice(0, partialIdx);
        }
      }
    }
    options.onToken(visible.trimEnd());
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line || !line.startsWith('data:')) continue;
        const payload = line.slice(5).trim();
        if (payload === '[DONE]') continue;
        try {
          const parsed = JSON.parse(payload);
          const delta = parsed?.choices?.[0]?.delta?.content;
          if (typeof delta === 'string') {
            fullText += delta;
            emitVisible(false);
          }
        } catch {
          // 忽略非标准 SSE 注释块
        }
      }
    }
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') {
      throw new LLMRequestError('LLM_ABORTED', '已中止生成。');
    }
    throw err;
  }

  emitVisible(true);
  return fullText;
}

export async function testLLMConnection(profile: LLMProfile): Promise<{ ok: boolean; message: string }> {
  try {
    const reply = await streamChatCompletion({
      profile: { ...profile, maxTokens: 32, temperature: 0.2 },
      messages: [
        { role: 'system', content: '你是一个连通性测试助手，请仅回复「星轨通明」四个字。' },
        { role: 'user', content: '测试连通' },
      ],
    });
    return { ok: true, message: `连接成功！模型回复：${reply.trim().slice(0, 40) || 'OK'}` };
  } catch (err) {
    return { ok: false, message: (err as Error).message || '连接失败' };
  }
}

/**
 * 双段输出三级容错提取器：分离叙事正文与末尾状态 JSON
 */
export function extractStructuredBlock<T>(
  rawText: string,
  startMarker: string,
  endMarker: string,
): { narrative: string; state: T | null; fallback: boolean } {
  const startIdx = rawText.indexOf(startMarker);
  if (startIdx === -1) {
    // 尝试兜底匹配末尾 ```json ... ``` 代码块
    const codeMatch = rawText.match(/```json\s*([\s\S]*?)```\s*$/i);
    if (codeMatch) {
      const narrative = rawText.slice(0, codeMatch.index).trim();
      const parsed = safeParseJson<T>(codeMatch[1]);
      return { narrative, state: parsed, fallback: !parsed };
    }
    return { narrative: rawText.trim(), state: null, fallback: true };
  }

  const narrative = rawText.slice(0, startIdx).trim();
  const afterStart = rawText.slice(startIdx + startMarker.length);
  const endIdx = afterStart.indexOf(endMarker);
  const jsonSlice = (endIdx === -1 ? afterStart : afterStart.slice(0, endIdx)).trim();
  const cleaned = jsonSlice.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  const parsed = safeParseJson<T>(cleaned);
  return { narrative, state: parsed, fallback: !parsed };
}

function safeParseJson<T>(input: string): T | null {
  try {
    return JSON.parse(input) as T;
  } catch {
    try {
      // 容错：清理尾部多余逗号与换行符
      const repaired = input
        .replace(/,\s*([}\]])/g, '$1')
        .replace(/[\u201C\u201D]/g, '"');
      return JSON.parse(repaired) as T;
    } catch {
      return null;
    }
  }
}
