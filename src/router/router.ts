import type { IRouter, IProviderClient, IQuotaManager, IModelRegistry, LLMRequest, LLMResult, RouterConfig } from "../types/index.js";
import { getProviderBaseUrl, getProviderEnvVar } from "../models/catalog.js";
import { createProvider } from "../providers/client.js";
import { QuotaManager } from "../quota/manager.js";
import { ModelRegistry } from "./registry.js";

export class LLMRouter implements IRouter {
  private providers: Map<string, IProviderClient> = new Map();
  private quota: IQuotaManager;
  private registry: IModelRegistry;
  private config: RouterConfig;

  constructor(config?: Partial<RouterConfig>) {
    this.config = {
      providers: config?.providers || {},
      defaults: {
        maxAttempts: config?.defaults?.maxAttempts ?? 10,
        cooldownMinutes: config?.defaults?.cooldownMinutes ?? 5,
        preferFastOverQuality: config?.defaults?.preferFastOverQuality ?? false,
      },
    };

    this.quota = new QuotaManager(this.config.defaults.cooldownMinutes);
    this.registry = new ModelRegistry();

    // Auto-discover available providers from env vars
    this.discoverProviders();
  }

  private discoverProviders(): void {
    const providerIds = [...new Set(this.registry.getModels().map(m => m.providerId))];

    for (const pid of providerIds) {
      // Check config first, then env var
      const configKey = this.config.providers[pid]?.apiKey;
      const envKey = process.env[getProviderEnvVar(pid)];

      const apiKey = configKey || envKey;
      if (apiKey) {
        this.providers.set(pid, createProvider(pid, apiKey));
      }
    }
  }

  addProvider(providerId: string, apiKey: string): void {
    this.providers.set(providerId, createProvider(providerId, apiKey));
  }

  getAvailableProviders(): string[] {
    return [...this.providers.keys()].filter(pid => this.quota.canRequest(pid));
  }

  async route(request: LLMRequest, preferProvider?: string): Promise<LLMResult> {
    const providers = preferProvider
      ? [preferProvider, ...this.getAvailableProviders().filter(p => p !== preferProvider)]
      : this.getAvailableProviders();

    for (const pid of providers) {
      if (!this.quota.canRequest(pid)) continue;

      const client = this.providers.get(pid);
      if (!client) continue;

      // Get best model for this provider
      const models = this.registry.getModelsByProvider(pid);
      if (models.length === 0) continue;

      const model = models[0]; // Already sorted by quality
      const req: LLMRequest = { ...request, model: model.id };

      const result = await client.call(req);
      this.quota.recordRequest(pid, result.ok, result.ok ? undefined : result.error);

      if (result.ok) return result;
    }

    return {
      ok: false,
      provider: "none",
      model: "none",
      error: `Nenhum provider disponível. Providers configurados: ${[...this.providers.keys()].join(", ")}`,
      retryable: false,
      latencyMs: 0,
    };
  }

  async routeWithFallback(request: LLMRequest, maxAttempts = 3): Promise<LLMResult> {
    let lastError: LLMResult | null = null;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const result = await this.route(request);
      if (result.ok) return result;
      lastError = result;

      if (!result.retryable) break;

      // Wait a bit before retry
      if (attempt < maxAttempts - 1) {
        await new Promise(r => setTimeout(r, 1000 * (attempt + 1)));
      }
    }

    return lastError!;
  }

  getQuotaManager(): IQuotaManager {
    return this.quota;
  }

  getRegistry(): IModelRegistry {
    return this.registry;
  }
}
