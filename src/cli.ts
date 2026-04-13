#!/usr/bin/env bun
import { LLMRouter } from "./router/router.js";
import { MODELS, getProviderEnvVar } from "./models/catalog.js";

const command = process.argv[2] || "help";

async function testAll() {
  console.log("🧪 Testando todos os modelos LLM gratuitos...\n");

  const router = new LLMRouter();
  const available = router.getAvailableProviders();

  if (available.length === 0) {
    console.log("❌ Nenhum provider configurado!");
    console.log("\nSet these env vars to enable providers:");
    const providerIds = [...new Set(MODELS.map(m => m.providerId))];
    for (const pid of providerIds) {
      const envVar = getProviderEnvVar(pid);
      const models = MODELS.filter(m => m.providerId === pid);
      console.log(`  ${envVar}  →  ${pid} (${models.length} models)`);
    }
    return;
  }

  console.log(`Providers disponíveis: ${available.join(", ")}\n`);

  const prompt = 'Write a Python function "fibonacci(n)" with type hints and docstring. Reply with ONLY code.';
  const results: any[] = [];

  for (const pid of available) {
    const models = router.getRegistry().getModelsByProvider(pid);

    for (const model of models.slice(0, 3)) { // Test top 3 per provider
      process.stdout.write(`  ${pid}/${model.id}... `);

      const result = await router.route({
        model: model.id,
        messages: [{ role: "user", content: prompt }],
        maxTokens: 1024,
      });

      if (result.ok) {
        console.log(`✅ ${result.latencyMs}ms`);
        results.push({ ...result, modelId: model.id });
      } else {
        console.log(`❌ ${result.error.slice(0, 60)}`);
        results.push({ ...result, modelId: model.id });
      }

      // Small delay to avoid rate limits
      await new Promise(r => setTimeout(r, 500));
    }
  }

  // Summary
  const ok = results.filter(r => r.ok);
  const fail = results.filter(r => !r.ok);

  console.log(`\n📊 Resultado: ${ok.length} ✅ | ${fail.length} ❌`);

  if (ok.length > 0) {
    console.log("\n🏆 Melhores modelos:");
    ok.sort((a, b) => a.latencyMs - b.latencyMs);
    for (const r of ok.slice(0, 5)) {
      console.log(`  ${r.provider}/${r.modelId} - ${r.latencyMs}ms`);
    }
  }
}

async function routePrompt() {
  const prompt = process.argv.slice(3).join(" ");
  if (!prompt) {
    console.log("Usage: llm-router route <prompt>");
    return;
  }

  const router = new LLMRouter();
  const result = await router.routeWithFallback({
    model: "auto",
    messages: [{ role: "user", content: prompt }],
  });

  if (result.ok) {
    console.log(`[${result.provider}/${result.model}] ${result.latencyMs}ms`);
    console.log(result.content);
  } else {
    console.error(`❌ ${result.error}`);
  }
}

function showStatus() {
  const router = new LLMRouter();
  const available = router.getAvailableProviders();
  const quota = router.getQuotaManager();

  console.log("📊 Status do LLM Free Router\n");
  console.log(`Providers configurados: ${available.length}\n`);

  for (const pid of available) {
    const remaining = quota.getRemainingQuota(pid);
    const models = router.getRegistry().getModelsByProvider(pid);
    console.log(`  ${pid}: ${remaining.minute} req/min | ${remaining.day} req/dia | ${models.length} modelos`);
  }

  console.log("\n📋 Catálogo completo:");
  for (const pid of [...new Set(MODELS.map(m => m.providerId))]) {
    const models = MODELS.filter(m => m.providerId === pid);
    const envVar = getProviderEnvVar(pid);
    const configured = available.includes(pid);
    console.log(`\n  ${pid} ${configured ? "✅" : "⏭️"} (${envVar})`);
    for (const m of models.slice(0, 3)) {
      console.log(`    - ${m.name} (quality: ${m.qualityScore}/10)`);
    }
    if (models.length > 3) console.log(`    ... +${models.length - 3} more`);
  }
}

function showHelp() {
  console.log(`
🆓 LLM Free Router - Rotas automáticas para LLMs gratuitos

Usage:
  llm-router test        Testa todos os modelos disponíveis
  llm-router route <msg> Envia prompt para melhor modelo
  llm-router status      Mostra status e quotas
  llm-router help        Mostra esta ajuda

Env vars (set to enable providers):
  AIHUBMIX_API_KEY       AIHubMix (MiniMax, GPT-4.1, GLM...)
  OPENROUTER_API_KEY     OpenRouter (Llama, Qwen, GPT-OSS...)
  HF_TOKEN               HuggingFace (MiniMax, GLM, Kimi...)
  GROQ_API_KEY           Groq (Llama, Qwen, Kimi - 14k/dia)
  GOOGLE_API_KEY         Google AI Studio (Gemini, Gemma)
  CEREBRAS_API_KEY       Cerebras (Llama - ultra rápido)
  COHERE_API_KEY         Cohere (Command A - 1k/mês)

Arquitetura: Dependency Injection
  createRouter(config?)  → IRouter
  router.route(req)      → LLMResult
  router.routeWithFallback(req) → LLMResult (retry automático)
`);
}

switch (command) {
  case "test": await testAll(); break;
  case "route": await routePrompt(); break;
  case "status": showStatus(); break;
  default: showHelp(); break;
}
