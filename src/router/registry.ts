import type { IModelRegistry, ModelInfo } from "../types/index.js";
import { MODELS } from "../models/catalog.js";

export class ModelRegistry implements IModelRegistry {
  private models: ModelInfo[];

  constructor(models: ModelInfo[] = MODELS) {
    this.models = models;
  }

  getModels(): ModelInfo[] {
    return [...this.models];
  }

  getModelsByProvider(providerId: string): ModelInfo[] {
    return this.models.filter(m => m.providerId === providerId);
  }

  getBestAvailableModels(task: "coding" | "reasoning" | "general" = "general"): ModelInfo[] {
    let filtered = this.models.filter(m => m.isFree);

    if (task === "coding") {
      filtered = filtered.filter(m => m.supportsCoding);
    } else if (task === "reasoning") {
      filtered = filtered.filter(m => m.supportsReasoning);
    }

    return filtered.sort((a, b) => b.qualityScore - a.qualityScore);
  }
}
