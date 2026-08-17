import fs from "fs";
import path from "path";
import { readFile } from "fs/promises";
import { QuoteInputSchema, QuoteAIResponseSchema } from "../lib/schemas.js";
import { callLLM } from "../services/llm.service.js";
import { getActiveConfig } from "../lib/llm-config.js";
import CostLogger from "../lib/cost-logger.js";

const costLogger = new CostLogger();
const __dirname = path.dirname(new URL(import.meta.url).pathname);

async function loadPromptTemplate() {
  const promptPath = path.join(__dirname, "../prompts/enrich-quote-v1.md");
  return readFile(promptPath, "utf-8");
}

// Build prompt with quote variables
function buildPrompt(template, quote) {
  let prompt = template;
  prompt = prompt.replace("{text}", quote.text);
  prompt = prompt.replace("{author}", quote.author);
  prompt = prompt.replace(
    "{tags}",
    quote.tags && quote.tags.length > 0 ? quote.tags.join(", ") : "N/A",
  );
  return prompt;
}

// POST /enrich-quote - Enrich a single quote with AI metadata
export async function enrichQuote(req, res) {
  try {
    const validatedInput = QuoteInputSchema.parse(req.body);

    const promptTemplate = await loadPromptTemplate();

    const prompt = buildPrompt(promptTemplate, validatedInput);

    const aiResponse = await callLLM(prompt, {
      endpoint: "/enrich-quote",
      validationSchema: QuoteAIResponseSchema,
    });

    // Log to cost logger
    costLogger.logCall(
      "/enrich-quote",
      getActiveConfig().model,
      aiResponse.tokens || { input: 0, output: 0 },
      "success",
    );

    // Return enriched quote
    res.json({
      success: true,
      data: {
        original: validatedInput,
        enriched: aiResponse,
        metadata: {
          model: getActiveConfig().model,
          enriched_at: new Date().toISOString(),
          cost_usd: aiResponse.cost_usd || 0,
        },
      },
    });
  } catch (error) {
    console.error("Error enriching quote:", error.message);

    // Log failed call to cost logger
    if (error.message.includes("LLM call failed")) {
      costLogger.logCall(
        "/enrich-quote",
        getActiveConfig().model,
        { input: 0, output: 0 },
        "error",
      );
    }

    res.status(400).json({
      success: false,
      error: error.message,
      details: error.issues || [],
    });
  }
}

export async function getCostStats(req, res) {
  try {
    const stats = costLogger.getStats();
    const limit = parseFloat(process.env.MAX_COST_LIMIT_USD || "10.00");

    res.json({
      success: true,
      data: {
        totalCalls: stats.totalCalls,
        successfulCalls: stats.successfulCalls,
        failedCalls: stats.failedCalls,
        timeoutCalls: stats.timeoutCalls,
        rateLimitedCalls: stats.rateLimitedCalls,
        totalCost: stats.totalCost,
        totalInputTokens: stats.totalInputTokens,
        totalOutputTokens: stats.totalOutputTokens,
        averageCostPerCall: stats.averageCostPerCall,
        limit_usd: limit,
        under_limit: costLogger.isWithinLimit(limit),
        remaining_budget: (limit - stats.totalCost).toFixed(4),
      },
    });
  } catch (error) {
    console.error("Error getting cost stats:", error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}

export async function getCostLogs(req, res) {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const entries = costLogger.getRecentEntries(limit);

    res.json({
      success: true,
      data: {
        count: entries.length,
        entries,
      },
    });
  } catch (error) {
    console.error("Error getting cost logs:", error.message);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
}
