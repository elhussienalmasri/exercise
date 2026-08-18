import axios from "axios";
import { config, getActiveConfig, getCostPerToken } from "../lib/llm-config.js";
import { AIResponseSchema } from "../lib/schemas.js";
import CostLogger from "../lib/cost-logger.js";

const costLogger = new CostLogger();

/**
 * Call the LLM with timeout and retry logic
 */
async function callLLM(prompt, options = {}) {
  const timeout = options.timeout || config.llm.timeout;
  const maxRetries = options.maxRetries || config.llm.maxRetries;
  const endpoint = options.endpoint || "POST /enrich-book";
  const validationSchema = options.validationSchema || AIResponseSchema;

  let lastError;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const response = await callLLMOnce(prompt, timeout);

      const validated = validationSchema.parse(response.data);

      costLogger.logCall({
        endpoint,
        model: getActiveConfig().model,
        tokens: response.tokens || { input: 0, output: 0 },
        cost_usd: response.cost_usd || 0,
        status: "success",
      });

      return validated;
    } catch (error) {
      lastError = error;

      if (isRetryableError(error) && attempt < maxRetries) {
        const delayMs = Math.min(
          config.llm.retryDelayMs * Math.pow(2, attempt - 1),
          config.llm.maxRetryDelayMs,
        );
        console.warn(
          `[LLM Retry ${attempt}/${maxRetries}] Error: ${error.message}. Retrying in ${delayMs}ms...`,
        );
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }

      break;
    }
  }

  const statusCode = lastError?.response?.status;
  const status = statusCode === 429 ? "rate_limit" : "error";

  costLogger.logCall({
    endpoint,
    model: getActiveConfig().model,
    tokens: { input: 0, output: 0 },
    cost_usd: 0,
    status,
  });

  throw new Error(
    `LLM call failed after ${maxRetries} attempts: ${lastError?.message || "Unknown error"}`,
  );
}

/**
 * Single LLM API call with timeout
 */
async function callLLMOnce(prompt, timeoutMs) {
  const provider = config.provider;
  const activeConfig = getActiveConfig();

  if (provider === "openrouter") {
    return callOpenRouter(prompt, activeConfig, timeoutMs);
  } else if (provider === "ollama") {
    return callOllama(prompt, activeConfig, timeoutMs);
  } else {
    throw new Error(`Unknown provider: ${provider}`);
  }
}

/**
 * Call OpenRouter API
 */
async function callOpenRouter(prompt, providerConfig, timeoutMs) {
  const llmEnabled =
    (process.env.LLM_ENABLED ?? "true").toLowerCase() === "true";

  if (!llmEnabled) {
    const error = new Error("AI service is temporarily disabled");
    error.statusCode = 503;
    throw error;
  }
  const costPerToken = getCostPerToken();

  try {
    const response = await axios.post(
      `${providerConfig.baseUrl}/chat/completions`,
      {
        model: providerConfig.model,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.3,
        top_p: 1,
        max_tokens: 300,
      },
      {
        headers: {
          Authorization: `Bearer ${providerConfig.apiKey}`,
          "HTTP-Referer": providerConfig.siteUrl,
          "X-Title": providerConfig.siteName,
          "Content-Type": "application/json",
        },
        timeout: timeoutMs,
      },
    );

    const content = response.data.choices[0].message.content;
    const inputTokens = response.data.usage?.prompt_tokens || 0;
    const outputTokens = response.data.usage?.completion_tokens || 0;

    const cost_usd =
      inputTokens * costPerToken.input + outputTokens * costPerToken.output;

    let data;
    try {
      data = JSON.parse(content);
    } catch (e) {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        data = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("Could not parse JSON from LLM response");
      }
    }

    return {
      data,
      tokens: { input: inputTokens, output: outputTokens },
      cost_usd,
    };
  } catch (error) {
    if (error.code === "ECONNABORTED" || error.message.includes("timeout")) {
      throw new Error("LLM call timed out");
    }
    throw error;
  }
}

/**
 * Call Ollama API (local)
 */
async function callOllama(prompt, providerConfig, timeoutMs) {
  const llmEnabled =
    (process.env.LLM_ENABLED ?? "true").toLowerCase() === "true";

  // Kill switch
  if (!llmEnabled) {
    const error = new Error("AI service is temporarily disabled");
    error.statusCode = 503;
    throw error;
  }
  const costPerToken = getCostPerToken();

  try {
    const response = await axios.post(
      `${providerConfig.baseUrl}/chat/completions`,
      {
        model: providerConfig.model,
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 300,
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
        timeout: timeoutMs,
      },
    );

    const content = response.data.choices[0].message.content;
    const inputTokens = response.data.usage?.prompt_tokens || 0;
    const outputTokens = response.data.usage?.completion_tokens || 0;

    const cost_usd = 0;

    let data;
    try {
      data = JSON.parse(content);
    } catch (e) {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        data = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error("Could not parse JSON from LLM response");
      }
    }

    return {
      data,
      tokens: { input: inputTokens, output: outputTokens },
      cost_usd,
    };
  } catch (error) {
    if (error.code === "ECONNABORTED" || error.message.includes("timeout")) {
      throw new Error("LLM call timed out");
    }
    throw error;
  }
}

/**
 * Determine if an error is retryable
 */
function isRetryableError(error) {
  const status = error.response?.status;

  // Never retry client/authentication errors
  if (status === 400 || status === 401 || status === 403) {
    return false;
  }

  // Retry timeouts
  if (
    error.message.includes("timeout") ||
    error.message.includes("timed out")
  ) {
    return true;
  }

  // Retry rate limits and server errors
  if (status === 429 || status >= 500) {
    return true;
  }

  return false;
}

/**
 * Get cost logger instance
 */
function getCostLogger() {
  return costLogger;
}

export { callLLM, getCostLogger };
