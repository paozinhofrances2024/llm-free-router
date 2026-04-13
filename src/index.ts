// DI Container
import { LLMRouter } from "./router/router.js";
import type { RouterConfig, IRouter } from "./types/index.js";

export { LLMRouter } from "./router/router.js";
export { QuotaManager } from "./quota/manager.js";
export { ModelRegistry } from "./router/registry.js";
export { createProvider, OpenAICompatClient } from "./providers/client.js";
export { MODELS, getModelsByProvider, getBestModelsForCoding } from "./models/catalog.js";
export * from "./types/index.js";

export function createRouter(config?: Partial<RouterConfig>): IRouter {
  return new LLMRouter(config);
}
