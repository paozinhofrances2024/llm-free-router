import type { ModelInfo, QuotaLimit } from "../types/index.js";

/**
 * Complete catalog of free LLM models with quota info.
 * Sources: https://github.com/cheahjs/free-llm-api-resources, provider docs
 * Last updated: 2026-04-13
 */

const PROVIDER_QUOTAS: Record<string, QuotaLimit> = {
  aihubmix: { requestsPerMinute: 3, requestsPerDay: 100 },
  openrouter: { requestsPerMinute: 20, requestsPerDay: 50 },
  huggingface: { requestsPerMinute: 10, requestsPerDay: 200 },
  groq: { requestsPerMinute: 30, requestsPerDay: 14400 },
  google: { requestsPerMinute: 5, requestsPerDay: 20 },
  cerebras: { requestsPerMinute: 30, requestsPerDay: 14400 },
  cohere: { requestsPerMinute: 20, requestsPerDay: 33 },
  cloudflare: { requestsPerMinute: 10, requestsPerDay: 500 },
  github: { requestsPerMinute: 5, requestsPerDay: 50 },
  mistral: { requestsPerMinute: 1, requestsPerDay: 500 },
  nvidia: { requestsPerMinute: 40, requestsPerDay: 2000 },
};

export const MODELS: ModelInfo[] = [
  // === AIHubMix (needs key) ===
  { id: "coding-minimax-m2.7-free", name: "MiniMax M2.7 Coding (free)", providerId: "aihubmix", isFree: true, contextWindow: 204800, maxOutputTokens: 13100, supportsCoding: true, supportsReasoning: true, qualityScore: 8, quota: PROVIDER_QUOTAS.aihubmix },
  { id: "coding-minimax-m2.5-free", name: "MiniMax M2.5 Coding (free)", providerId: "aihubmix", isFree: true, contextWindow: 204800, maxOutputTokens: 13100, supportsCoding: true, supportsReasoning: true, qualityScore: 7, quota: PROVIDER_QUOTAS.aihubmix },
  { id: "coding-minimax-m2.1-free", name: "MiniMax M2.1 Coding (free)", providerId: "aihubmix", isFree: true, contextWindow: 204800, maxOutputTokens: 13100, supportsCoding: true, supportsReasoning: true, qualityScore: 7, quota: PROVIDER_QUOTAS.aihubmix },
  { id: "coding-glm-4.6-free", name: "GLM 4.6 Coding (free)", providerId: "aihubmix", isFree: true, contextWindow: 200000, maxOutputTokens: 20000, supportsCoding: true, supportsReasoning: true, qualityScore: 7, quota: PROVIDER_QUOTAS.aihubmix },
  { id: "gpt-4.1-free", name: "GPT-4.1 (free)", providerId: "aihubmix", isFree: true, contextWindow: 128000, maxOutputTokens: 32000, supportsCoding: true, supportsReasoning: true, qualityScore: 9, quota: PROVIDER_QUOTAS.aihubmix },
  { id: "gpt-4.1-mini-free", name: "GPT-4.1 Mini (free)", providerId: "aihubmix", isFree: true, contextWindow: 128000, maxOutputTokens: 16000, supportsCoding: true, supportsReasoning: false, qualityScore: 7, quota: PROVIDER_QUOTAS.aihubmix },
  { id: "gpt-4.1-nano-free", name: "GPT-4.1 Nano (free)", providerId: "aihubmix", isFree: true, contextWindow: 128000, maxOutputTokens: 8000, supportsCoding: true, supportsReasoning: false, qualityScore: 5, quota: PROVIDER_QUOTAS.aihubmix },
  { id: "gpt-4o-free", name: "GPT-4o (free)", providerId: "aihubmix", isFree: true, contextWindow: 128000, maxOutputTokens: 16000, supportsCoding: true, supportsReasoning: false, qualityScore: 8, quota: PROVIDER_QUOTAS.aihubmix },
  { id: "gemini-3-flash-preview-free", name: "Gemini 3 Flash (free)", providerId: "aihubmix", isFree: true, contextWindow: 1000000, maxOutputTokens: 64000, supportsCoding: true, supportsReasoning: true, qualityScore: 8, quota: PROVIDER_QUOTAS.aihubmix },
  { id: "kimi-for-coding-free", name: "Kimi Coding (free)", providerId: "aihubmix", isFree: true, contextWindow: 131072, maxOutputTokens: 8192, supportsCoding: true, supportsReasoning: false, qualityScore: 6, quota: PROVIDER_QUOTAS.aihubmix },
  { id: "qwen3.6-plus-preview-free", name: "Qwen 3.6 Plus (free)", providerId: "aihubmix", isFree: true, contextWindow: 1000000, maxOutputTokens: 65536, supportsCoding: true, supportsReasoning: true, qualityScore: 7, quota: PROVIDER_QUOTAS.aihubmix },

  // === OpenRouter (50 req/day) ===
  { id: "meta-llama/llama-3.3-70b-instruct:free", name: "Llama 3.3 70B (free)", providerId: "openrouter", isFree: true, contextWindow: 128000, maxOutputTokens: 8192, supportsCoding: true, supportsReasoning: false, qualityScore: 7, quota: PROVIDER_QUOTAS.openrouter },
  { id: "qwen/qwen3-coder:free", name: "Qwen3 Coder 480B (free)", providerId: "openrouter", isFree: true, contextWindow: 256000, maxOutputTokens: 8192, supportsCoding: true, supportsReasoning: false, qualityScore: 8, quota: PROVIDER_QUOTAS.openrouter },
  { id: "qwen/qwen3-next-80b-a3b-instruct:free", name: "Qwen3 Next 80B (free)", providerId: "openrouter", isFree: true, contextWindow: 256000, maxOutputTokens: 8192, supportsCoding: true, supportsReasoning: false, qualityScore: 7, quota: PROVIDER_QUOTAS.openrouter },
  { id: "openai/gpt-oss-120b:free", name: "GPT-OSS 120B (free)", providerId: "openrouter", isFree: true, contextWindow: 131072, maxOutputTokens: 8192, supportsCoding: true, supportsReasoning: false, qualityScore: 7, quota: PROVIDER_QUOTAS.openrouter },
  { id: "google/gemma-3-27b-it:free", name: "Gemma 3 27B (free)", providerId: "openrouter", isFree: true, contextWindow: 96000, maxOutputTokens: 8192, supportsCoding: false, supportsReasoning: false, qualityScore: 5, quota: PROVIDER_QUOTAS.openrouter },
  { id: "mistralai/mistral-small-3.1-24b-instruct:free", name: "Mistral Small 3.1 (free)", providerId: "openrouter", isFree: true, contextWindow: 128000, maxOutputTokens: 8192, supportsCoding: true, supportsReasoning: false, qualityScore: 6, quota: PROVIDER_QUOTAS.openrouter },
  { id: "z-ai/glm-4.5-air:free", name: "GLM 4.5 Air (free)", providerId: "openrouter", isFree: true, contextWindow: 131072, maxOutputTokens: 8192, supportsCoding: false, supportsReasoning: false, qualityScore: 5, quota: PROVIDER_QUOTAS.openrouter },
  { id: "nvidia/nemotron-3-nano-30b-a3b:free", name: "Nemotron 3 Nano 30B (free)", providerId: "openrouter", isFree: true, contextWindow: 128000, maxOutputTokens: 8192, supportsCoding: false, supportsReasoning: false, qualityScore: 5, quota: PROVIDER_QUOTAS.openrouter },

  // === HuggingFace ($0.10/mo credits) ===
  { id: "MiniMaxAI/MiniMax-M2.7:fireworks-ai", name: "MiniMax M2.7 (HF)", providerId: "huggingface", isFree: true, contextWindow: 204800, maxOutputTokens: 8192, supportsCoding: false, supportsReasoning: false, qualityScore: 7, quota: PROVIDER_QUOTAS.huggingface },
  { id: "MiniMaxAI/MiniMax-M2.5:fireworks-ai", name: "MiniMax M2.5 (HF)", providerId: "huggingface", isFree: true, contextWindow: 204800, maxOutputTokens: 8192, supportsCoding: false, supportsReasoning: false, qualityScore: 7, quota: PROVIDER_QUOTAS.huggingface },
  { id: "zai-org/GLM-5:fireworks-ai", name: "GLM 5 (HF)", providerId: "huggingface", isFree: true, contextWindow: 202752, maxOutputTokens: 8192, supportsCoding: true, supportsReasoning: false, qualityScore: 8, quota: PROVIDER_QUOTAS.huggingface },
  { id: "zai-org/GLM-5.1:fireworks-ai", name: "GLM 5.1 (HF)", providerId: "huggingface", isFree: true, contextWindow: 202752, maxOutputTokens: 8192, supportsCoding: true, supportsReasoning: false, qualityScore: 8, quota: PROVIDER_QUOTAS.huggingface },
  { id: "moonshotai/Kimi-K2.5:fireworks-ai", name: "Kimi K2.5 (HF)", providerId: "huggingface", isFree: true, contextWindow: 262144, maxOutputTokens: 8192, supportsCoding: true, supportsReasoning: false, qualityScore: 8, quota: PROVIDER_QUOTAS.huggingface },

  // === Groq (1k-14k req/day) ===
  { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B (Groq)", providerId: "groq", isFree: true, contextWindow: 131072, maxOutputTokens: 32768, supportsCoding: true, supportsReasoning: false, qualityScore: 7, quota: { ...PROVIDER_QUOTAS.groq, requestsPerDay: 1000 } },
  { id: "llama-3.1-8b-instant", name: "Llama 3.1 8B (Groq)", providerId: "groq", isFree: true, contextWindow: 131072, maxOutputTokens: 8192, supportsCoding: true, supportsReasoning: false, qualityScore: 5, quota: PROVIDER_QUOTAS.groq },
  { id: "qwen/qwen3-32b", name: "Qwen3 32B (Groq)", providerId: "groq", isFree: true, contextWindow: 131072, maxOutputTokens: 8192, supportsCoding: true, supportsReasoning: false, qualityScore: 7, quota: { ...PROVIDER_QUOTAS.groq, requestsPerDay: 1000 } },
  { id: "moonshotai/kimi-k2-instruct", name: "Kimi K2 (Groq)", providerId: "groq", isFree: true, contextWindow: 131072, maxOutputTokens: 8192, supportsCoding: true, supportsReasoning: false, qualityScore: 7, quota: { ...PROVIDER_QUOTAS.groq, requestsPerDay: 1000 } },

  // === Google AI Studio (20-500 req/day) ===
  { id: "gemini-3-flash-preview", name: "Gemini 3 Flash", providerId: "google", isFree: true, contextWindow: 1000000, maxOutputTokens: 64000, supportsCoding: true, supportsReasoning: true, qualityScore: 8, quota: PROVIDER_QUOTAS.google },
  { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", providerId: "google", isFree: true, contextWindow: 1000000, maxOutputTokens: 64000, supportsCoding: true, supportsReasoning: true, qualityScore: 8, quota: PROVIDER_QUOTAS.google },
  { id: "gemma-3-27b-it", name: "Gemma 3 27B (Google)", providerId: "google", isFree: true, contextWindow: 96000, maxOutputTokens: 8192, supportsCoding: false, supportsReasoning: false, qualityScore: 5, quota: { requestsPerMinute: 30, requestsPerDay: 14400 } },

  // === Cerebras (14k req/day, ultra fast) ===
  { id: "llama3.1-8b", name: "Llama 3.1 8B (Cerebras)", providerId: "cerebras", isFree: true, contextWindow: 131072, maxOutputTokens: 8192, supportsCoding: true, supportsReasoning: false, qualityScore: 5, quota: PROVIDER_QUOTAS.cerebras },

  // === Cohere (1k req/month) ===
  { id: "command-a-03-2025", name: "Command A (Cohere)", providerId: "cohere", isFree: true, contextWindow: 256000, maxOutputTokens: 4096, supportsCoding: false, supportsReasoning: false, qualityScore: 6, quota: PROVIDER_QUOTAS.cohere },
];

export function getModelsByProvider(providerId: string): ModelInfo[] {
  return MODELS.filter(m => m.providerId === providerId);
}

export function getBestModelsForCoding(): ModelInfo[] {
  return MODELS
    .filter(m => m.isFree && m.supportsCoding)
    .sort((a, b) => b.qualityScore - a.qualityScore);
}

export function getProviderBaseUrl(providerId: string): string {
  const urls: Record<string, string> = {
    aihubmix: "https://aihubmix.com/v1",
    openrouter: "https://openrouter.ai/api/v1",
    huggingface: "https://router.huggingface.co/v1",
    groq: "https://api.groq.com/openai/v1",
    google: "https://generativelanguage.googleapis.com/v1beta/openai",
    cerebras: "https://api.cerebras.ai/v1",
    cohere: "https://api.cohere.com/v2",
    cloudflare: "https://api.cloudflare.com/client/v4/accounts/{ACCOUNT_ID}/ai/v1",
    github: "https://models.inference.ai.azure.com/v1",
    mistral: "https://api.mistral.ai/v1",
    nvidia: "https://integrate.api.nvidia.com/v1",
  };
  return urls[providerId] || "";
}

export function getProviderEnvVar(providerId: string): string {
  const vars: Record<string, string> = {
    aihubmix: "AIHUBMIX_API_KEY",
    openrouter: "OPENROUTER_API_KEY",
    huggingface: "HF_TOKEN",
    groq: "GROQ_API_KEY",
    google: "GOOGLE_API_KEY",
    cerebras: "CEREBRAS_API_KEY",
    cohere: "COHERE_API_KEY",
    cloudflare: "CLOUDFLARE_API_KEY",
    github: "GITHUB_TOKEN",
    mistral: "MISTRAL_API_KEY",
    nvidia: "NVIDIA_API_KEY",
  };
  return vars[providerId] || "";
}
