# Types

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMRequest {
  model: string;
  messages: LLMMessage[];
  maxTokens?: number;
  temperature?: number;
}

export interface LLMResponse {
  ok: true;
  provider: string;
  model: string;
  content: string;
  usage: { promptTokens: number; completionTokens: number };
  latencyMs: number;
}

export interface LLMError {
  ok: false;
  provider: string;
  model: string;
  error: string;
  retryable: boolean;
  latencyMs: number;
}

export type LLMResult = LLMResponse | LLMError;

// Quota types
export interface QuotaLimit {
  requestsPerMinute: number;
  requestsPerDay: number;
  requestsPerMonth?: number;
  tokensPerMinute?: number;
  tokensPerDay?: number;
}

export interface QuotaState {
  providerId: string;
  minuteRequests: { ts: number }[];
  dayRequests: { ts: number }[];
  monthRequests: { ts: number }[];
  cooldownUntil: number;
  consecutiveErrors: number;
  lastError?: string;
}

// Provider types
export interface ProviderConfig {
  id: string;
  name: string;
  baseUrl: string;
  apiKeyEnvVar?: string;
  requiresKey: boolean;
  notes: string;
  signupUrl?: string;
}

export interface ModelInfo {
  id: string;
  name: string;
  providerId: string;
  isFree: boolean;
  contextWindow: number;
  maxOutputTokens: number;
  supportsCoding: boolean;
  supportsReasoning: boolean;
  qualityScore: number; // 1-10 heuristic
  quota: QuotaLimit;
}

// DI Container
export interface IProviderClient {
  readonly config: ProviderConfig;
  call(request: LLMRequest): Promise<LLMResult>;
}

export interface IQuotaManager {
  canRequest(providerId: string): boolean;
  recordRequest(providerId: string, ok: boolean, error?: string): void;
  getState(providerId: string): QuotaState;
  getRemainingQuota(providerId: string): { minute: number; day: number };
}

export interface IModelRegistry {
  getModels(): ModelInfo[];
  getModelsByProvider(providerId: string): ModelInfo[];
  getBestAvailableModels(task?: "coding" | "reasoning" | "general"): ModelInfo[];
}

export interface IRouter {
  route(request: LLMRequest, preferProvider?: string): Promise<LLMResult>;
  routeWithFallback(request: LLMRequest, maxAttempts?: number): Promise<LLMResult>;
}

// Config
export interface RouterConfig {
  providers: {
    [providerId: string]: {
      apiKey?: string;
      enabled?: boolean;
    };
  };
  defaults: {
    maxAttempts: number;
    cooldownMinutes: number;
    preferFastOverQuality: boolean;
  };
}
