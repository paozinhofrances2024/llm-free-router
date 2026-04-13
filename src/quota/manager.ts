import type { IQuotaManager, QuotaState, QuotaLimit } from "../types/index.js";
import { MODELS } from "../models/catalog.js";

export class QuotaManager implements IQuotaManager {
  private states: Map<string, QuotaState> = new Map();
  private cooldownMinutes: number;

  constructor(cooldownMinutes = 5) {
    this.cooldownMinutes = cooldownMinutes;
  }

  private getOrCreate(providerId: string): QuotaState {
    if (!this.states.has(providerId)) {
      this.states.set(providerId, {
        providerId,
        minuteRequests: [],
        dayRequests: [],
        monthRequests: [],
        cooldownUntil: 0,
        consecutiveErrors: 0,
      });
    }
    return this.states.get(providerId)!;
  }

  private pruneOld(tsList: { ts: number }[], maxAgeMs: number): { ts: number }[] {
    const cutoff = Date.now() - maxAgeMs;
    return tsList.filter(e => e.ts > cutoff);
  }

  canRequest(providerId: string): boolean {
    const state = this.getOrCreate(providerId);
    const now = Date.now();

    // Check cooldown
    if (now < state.cooldownUntil) return false;

    // Get quota for this provider (use first model's quota as provider-level)
    const model = MODELS.find(m => m.providerId === providerId);
    if (!model) return false;

    const quota = model.quota;

    // Prune and check
    state.minuteRequests = this.pruneOld(state.minuteRequests, 60_000);
    state.dayRequests = this.pruneOld(state.dayRequests, 86_400_000);

    if (state.minuteRequests.length >= quota.requestsPerMinute) return false;
    if (state.dayRequests.length >= quota.requestsPerDay) return false;
    if (quota.requestsPerMonth) {
      state.monthRequests = this.pruneOld(state.monthRequests, 30 * 86_400_000);
      if (state.monthRequests.length >= quota.requestsPerMonth) return false;
    }

    return true;
  }

  recordRequest(providerId: string, ok: boolean, error?: string): void {
    const state = this.getOrCreate(providerId);
    const now = Date.now();
    const entry = { ts: now };

    state.minuteRequests.push(entry);
    state.dayRequests.push(entry);
    state.monthRequests.push(entry);

    if (ok) {
      state.consecutiveErrors = 0;
      state.lastError = undefined;
    } else {
      state.consecutiveErrors++;
      state.lastError = error;
      // Cooldown on rate limit or consecutive errors >= 3
      if (error?.includes("429") || error?.toLowerCase().includes("rate") || error?.toLowerCase().includes("limit") || state.consecutiveErrors >= 3) {
        state.cooldownUntil = now + this.cooldownMinutes * 60_000;
      }
    }
  }

  getState(providerId: string): QuotaState {
    return this.getOrCreate(providerId);
  }

  getRemainingQuota(providerId: string): { minute: number; day: number } {
    const state = this.getOrCreate(providerId);
    const model = MODELS.find(m => m.providerId === providerId);
    if (!model) return { minute: 0, day: 0 };

    state.minuteRequests = this.pruneOld(state.minuteRequests, 60_000);
    state.dayRequests = this.pruneOld(state.dayRequests, 86_400_000);

    return {
      minute: Math.max(0, model.quota.requestsPerMinute - state.minuteRequests.length),
      day: Math.max(0, model.quota.requestsPerDay - state.dayRequests.length),
    };
  }

  // Export/import state for persistence
  exportState(): Record<string, QuotaState> {
    const out: Record<string, QuotaState> = {};
    for (const [k, v] of this.states) out[k] = v;
    return out;
  }

  importState(data: Record<string, QuotaState>): void {
    for (const [k, v] of Object.entries(data)) this.states.set(k, v);
  }
}
