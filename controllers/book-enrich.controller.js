import { BookInputSchema } from "../lib/schemas.js";
import { callLLM, getCostLogger } from "../services/llm.service.js";
import { config, getActiveConfig } from "../lib/llm-config.js";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const costLogger = getCostLogger();

async function enrichBook(req, res) {
  try {
    const book = req.body;
    const validatedBook = BookInputSchema.parse(book);

    const promptTemplate = loadPromptTemplate();
    const prompt = buildPrompt(promptTemplate, validatedBook);

    const enriched = await callLLM(prompt, {
      endpoint: "POST /enrich-book",
      timeout: config.llm.timeout,
      maxRetries: config.llm.maxRetries,
    });

    if (
      config.cost.enabled &&
      !costLogger.isWithinLimit(config.cost.maxLimitUsd)
    ) {
      return res.status(402).json({
        success: false,
        error: "Cost limit exceeded",
        details: `Total cost (${costLogger.getTotalCost().toFixed(4)} USD) exceeds limit (${config.cost.maxLimitUsd} USD)`,
        currentCost: costLogger.getTotalCost(),
      });
    }

    const response = {
      success: true,
      data: {
        original: validatedBook,
        enriched,
        metadata: {
          model: getActiveConfig().model,
          enriched_at: new Date().toISOString(),
          cost_usd: costLogger.getRecentEntries(1)[0]?.cost_usd || 0,
        },
      },
    };

    res.status(200).json(response);
  } catch (error) {
    console.error("Error in enrichBook:", error);

    if (error.statusCode === 503) {
      return res.status(503).json({
        success: false,
        error: "AI service is temporarily disabled",
        details: error.message,
      });
    }

    if (error.name === "ZodError") {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: error.errors
          .map((e) => `${e.path.join(".")}: ${e.message}`)
          .join("; "),
      });
    }

    if (error.message.includes("Cost limit")) {
      return res.status(402).json({
        success: false,
        error: "Cost limit exceeded",
        details: error.message,
      });
    }

    if (error.message.includes("LLM call failed")) {
      return res.status(503).json({
        success: false,
        error: "LLM service unavailable",
        details: error.message,
      });
    }

    res.status(500).json({
      success: false,
      error: "Internal server error",
      details: error.message,
    });
  }
}

async function getCostStats(req, res) {
  try {
    const stats = costLogger.getStats();
    const limit = config.cost.maxLimitUsd;

    res.status(200).json({
      success: true,
      data: {
        ...stats,
        limit_usd: limit,
        under_limit: costLogger.isWithinLimit(limit),
        remaining_budget: (limit - stats.totalCost).toFixed(4),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to get stats",
      details: error.message,
    });
  }
}

async function getCostLogs(req, res) {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const entries = costLogger.getRecentEntries(limit);

    res.status(200).json({
      success: true,
      data: {
        count: entries.length,
        entries,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: "Failed to get logs",
      details: error.message,
    });
  }
}

// Load prompt template from file
function loadPromptTemplate() {
  const templatePath = path.join(__dirname, "../prompts/enrich-book-v1.md");
  try {
    return fs.readFileSync(templatePath, "utf-8");
  } catch (error) {
    throw new Error(`Failed to load prompt template: ${error.message}`);
  }
}

// Build prompt by substituting variables
function buildPrompt(template, book) {
  let prompt = template;
  prompt = prompt.replace("{title}", book.title);
  prompt = prompt.replace("{rating}", book.rating);
  prompt = prompt.replace("{price}", book.price || "N/A");
  return prompt;
}

export { enrichBook, getCostStats, getCostLogs };
