# 🆓 LLM Free Router

Roteador automático para LLMs gratuitos com gestão de quota, fallback, e arquitetura Dependency Injection.

## Features

- **7+ providers** com 40+ modelos gratuitos
- **Gestão automática de quota** (req/min, req/dia, cooldown)
- **Fallback inteligente** — tenta próximo provider se um falhar
- **DI architecture** — fácil de extender com novos providers
- **Zero deps** — só bun + fetch nativo
- **OpenAI-compatible** — funciona com qualquer provider que siga a API OpenAI

## Providers Suportados

| Provider | Key Env Var | Free Quota | Melhores Modelos |
|----------|-------------|------------|-----------------|
| AIHubMix | `AIHUBMIX_API_KEY` | ~100 req/dia | MiniMax M2.7, GPT-4.1, Gemini 3 |
| OpenRouter | `OPENROUTER_API_KEY` | 50 req/dia | Llama 3.3 70B, Qwen3 Coder |
| HuggingFace | `HF_TOKEN` | $0.10/mês | MiniMax M2.7, GLM 5, Kimi K2.5 |
| Groq | `GROQ_API_KEY` | 1k-14k req/dia | Llama 3.3 70B, Qwen3 32B |
| Google | `GOOGLE_API_KEY` | 20-500 req/dia | Gemini 2.5/3 Flash |
| Cerebras | `CEREBRAS_API_KEY` | 14k req/dia | Llama 3.1 8B (ultra fast) |
| Cohere | `COHERE_API_KEY` | 1k req/mês | Command A |

## Instalação

```bash
bun install
```

## Uso

### CLI

```bash
# Testar todos os modelos disponíveis
bun run src/cli.ts test

# Roteia prompt para melhor modelo disponível
bun run src/cli.ts route "Explain async/await in TypeScript"

# Ver status e quotas
bun run src/cli.ts status
```

### Programático (DI)

```typescript
import { createRouter } from "./src/index.js";

const router = createRouter({
  providers: {
    aihubmix: { apiKey: "sk-..." },
    groq: { apiKey: "gsk_..." },
  },
  defaults: {
    maxAttempts: 5,
    cooldownMinutes: 3,
    preferFastOverQuality: false,
  },
});

const result = await router.routeWithFallback({
  model: "auto",
  messages: [{ role: "user", content: "Write a Python sort function" }],
  maxTokens: 2048,
});

if (result.ok) {
  console.log(`${result.provider}/${result.model}: ${result.content}`);
}
```

### Injetar provider customizado

```typescript
import { LLMRouter, OpenAICompatClient } from "./src/index.js";

const router = new LLMRouter();

// Adicionar provider custom
router.addProvider("my-provider", "my-api-key");
```

## Arquitetura (DI)

```
src/
├── types/index.ts          # Interfaces (IProviderClient, IQuotaManager, IRouter...)
├── models/catalog.ts       # Catálogo de modelos com quotas
├── providers/client.ts     # OpenAI-compatible client (implementa IProviderClient)
├── quota/manager.ts        # Gestão de quota (implementa IQuotaManager)
├── router/
│   ├── registry.ts         # Registry de modelos (implementa IModelRegistry)
│   └── router.ts           # Router principal (implementa IRouter)
├── index.ts                # Exports + DI factory
└── cli.ts                  # CLI interface
```

Todas as interfaces são injetáveis — basta implementar `IProviderClient` para adicionar um provider novo.

## Configuração das API Keys

Set as env vars dos providers que você quer usar:

```bash
export AIHUBMIX_API_KEY="sk-..."
export GROQ_API_KEY="gsk_..."
export GOOGLE_API_KEY="AIza..."
```

Links para criar contas grátis:
- **OpenRouter**: https://openrouter.ai
- **Groq**: https://console.groq.com
- **Google**: https://aistudio.google.com
- **Cerebras**: https://cloud.cerebras.ai
- **HuggingFace**: https://huggingface.co/settings/tokens

## Fonte dos dados

- https://github.com/cheahjs/free-llm-api-resources
- Provider docs oficiais
