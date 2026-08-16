import dotenv from "dotenv";

dotenv.config();

const config = {
  // Provider selection: 'openrouter' or 'ollama'
  provider: process.env.LLM_PROVIDER || "ollama",

  // OpenRouter configuration
  openRouter: {
    apiKey: process.env.LLM_API_KEY || "",
    baseUrl: process.env.LLM_API_URL || "https://openrouter.ai/api/v1",
    model: process.env.LLM_MODEL || "openrouter/auto",
    siteUrl: "http://localhost:3000",
    siteName: "Book Enrichment API",
  },

  // Ollama configuration
  ollama: {
    baseUrl: process.env.OLLAMA_URL || "http://localhost:11434/v1",
    model: process.env.OLLAMA_MODEL || "gemma3:1b",
    apiKey: "ollama",
  },

  // LLM call configuration
  llm: {
    temperature: 0.3,
    timeout: parseInt(process.env.LLM_TIMEOUT_MS || "10000"),
    maxRetries: parseInt(process.env.LLM_MAX_RETRIES || "3"),
    retryDelayMs: 1000,
    maxRetryDelayMs: 5000,
  },

  // Cost management
  cost: {
    maxLimitUsd: parseFloat(process.env.MAX_COST_LIMIT_USD || "10.00"),
    enabled: process.env.COST_LIMIT_ENABLED === "true",
    costPerInputToken: {
      "openrouter/auto": 0.00001,
      "gemma3:1b": 0,
    },
    costPerOutputToken: {
      "openrouter/auto": 0.00005,
      "gemma3:1b": 0,
    },
  },

  // Logging
  logging: {
    logFile: process.env.COST_LOG_FILE || "./logs/cost-log.json",
    logToConsole: process.env.LOG_TO_CONSOLE === "true",
  },
};

/**
 * Get the active LLM configuration
 */
function getActiveConfig() {
  if (config.provider === "openrouter") {
    if (!config.openRouter.apiKey) {
      throw new Error(
        "LLM_API_KEY environment variable is required for OpenRouter",
      );
    }
    return config.openRouter;
  } else if (config.provider === "ollama") {
    return config.ollama;
  } else {
    throw new Error(`Unknown LLM provider: ${config.provider}`);
  }
}

/**
 * Get cost per token for the active model
 */
function getCostPerToken() {
  const activeConfig = getActiveConfig();
  const model = activeConfig.model;

  return {
    input: config.cost.costPerInputToken[model] || 0,
    output: config.cost.costPerOutputToken[model] || 0,
  };
}

export { config, getActiveConfig, getCostPerToken };
