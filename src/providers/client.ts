import type { IProviderClient, LLMRequest, LLMResult, ProviderConfig } from "../types/index.js";
import { getProviderBaseUrl } from "../models/catalog.js";

export class OpenAICompatClient implements IProviderClient {
  readonly config: ProviderConfig;

  constructor(
    providerId: string,
    providerName: string,
    private apiKey: string,
    private envVar?: string,
    notes = "",
    signupUrl?: string,
  ) {
    this.config = {
      id: providerId,
      name: providerName,
      baseUrl: getProviderBaseUrl(providerId),
      apiKeyEnvVar: envVar,
      requiresKey: !!envVar,
      notes,
      signupUrl,
    };
  }

  async call(request: LLMRequest): Promise<LLMResult> {
    const start = Date.now();
    const url = `${this.config.baseUrl}/chat/completions`;

    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (this.apiKey) headers["Authorization"] = `Bearer ${this.apiKey}`;

      const body = JSON.stringify({
        model: request.model,
        messages: request.messages,
        max_tokens: request.maxTokens ?? 2048,
        temperature: request.temperature ?? 0.7,
      });

      const resp = await fetch(url, {
        method: "POST",
        headers,
        body,
        signal: AbortSignal.timeout(60_000),
      });

      const latencyMs = Date.now() - start;
      const data = await resp.json() as any;

      if (!resp.ok) {
        const errMsg = data?.error?.message || data?.message || JSON.stringify(data).slice(0, 200);
        return {
          ok: false,
          provider: this.config.id,
          model: request.model,
          error: errMsg,
          retryable: resp.status === 429 || resp.status >= 500,
          latencyMs,
        };
      }

      const content = data?.choices?.[0]?.message?.content || "";
      const usage = data?.usage || {};

      return {
        ok: true,
        provider: this.config.id,
        model: request.model,
        content,
        usage: {
          promptTokens: usage.prompt_tokens || 0,
          completionTokens: usage.completion_tokens || 0,
        },
        latencyMs,
      };
    } catch (err: any) {
      return {
        ok: false,
        provider: this.config.id,
        model: request.model,
        error: err.message || String(err),
        retryable: true,
        latencyMs: Date.now() - start,
      };
    }
  }
}

// Provider factory
export function createProvider(
  providerId: string,
  apiKey: string,
): OpenAICompatClient {
  const defs: Record<string, { name: string; envVar: string; notes: string; signupUrl: string }> = {
    aihubmix: { name: "AIHubMix", envVar: "AIHUBMIX_API_KEY", notes: "Quota diário", signupUrl: "https://aihubmix.com" },
    openrouter: { name: "OpenRouter", envVar: "OPENROUTER_API_KEY", notes: "50 req/dia grátis", signupUrl: "https://openrouter.ai" },
    huggingface: { name: "HuggingFace", envVar: "HF_TOKEN", notes: "$0.10/mês créditos", signupUrl: "https://huggingface.co/settings/tokens" },
    groq: { name: "Groq", envVar: "GROQ_API_KEY", notes: "14k req/dia, ultra rápido", signupUrl: "https://console.groq.com" },
    google: { name: "Google AI Studio", envVar: "GOOGLE_API_KEY", notes: "Gemini grátis", signupUrl: "https://aistudio.google.com" },
    cerebras: { name: "Cerebras", envVar: "CEREBRAS_API_KEY", notes: "14k req/dia, velocidade extrema", signupUrl: "https://cloud.cerebras.ai" },
    cohere: { name: "Cohere", envVar: "COHERE_API_KEY", notes: "1k req/mês", signupUrl: "https://cohere.com" },
    github: { name: "GitHub Models", envVar: "GITHUB_TOKEN", notes: "Limitado ao tier Copilot", signupUrl: "https://github.com/marketplace/models" },
    mistral: { name: "Mistral", envVar: "MISTRAL_API_KEY", notes: "Precisa verif. telefone", signupUrl: "https://console.mistral.ai" },
    nvidia: { name: "NVIDIA NIM", envVar: "NVIDIA_API_KEY", notes: "Precisa verif. telefone", signupUrl: "https://build.nvidia.com" },
  };

  const def = defs[providerId];
  if (!def) throw new Error(`Unknown provider: ${providerId}`);

  return new OpenAICompatClient(providerId, def.name, apiKey, def.envVar, def.notes, def.signupUrl);
}
