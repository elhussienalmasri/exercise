import fs from "fs";
import path from "path";
import { config } from "./llm-config.js";
import { CostLogEntrySchema } from "./schemas.js";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Cost Logger - tracks LLM API usage and costs
 */
class CostLogger {
  constructor() {
    this.entries = [];
    this.loadExistingLogs();
  }

  /**
   * Load existing logs from file
   */
  loadExistingLogs() {
    const logFilePath = config.logging.logFile;
    const logDir = path.dirname(logFilePath);

    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }

    if (fs.existsSync(logFilePath)) {
      try {
        const data = fs.readFileSync(logFilePath, "utf-8");
        this.entries = JSON.parse(data) || [];
      } catch (error) {
        console.warn("Failed to load existing cost logs:", error.message);
        this.entries = [];
      }
    }
  }

  /**
   * Log a single LLM call
   */
  logCall(callData) {
    const entry = {
      timestamp: new Date().toISOString(),
      endpoint: callData.endpoint,
      model: callData.model,
      tokens: callData.tokens,
      cost_usd: callData.cost_usd,
      status: callData.status,
    };

    try {
      CostLogEntrySchema.parse(entry);
    } catch (error) {
      console.error("Invalid cost log entry:", error.message);
      return;
    }

    this.entries.push(entry);
    this.saveToFile();

    if (config.logging.logToConsole) {
      console.log(
        `[COST] ${entry.model} @ ${entry.timestamp}: $${entry.cost_usd.toFixed(4)} (${entry.tokens.input}/${entry.tokens.output} tokens)`,
      );
    }
  }

  /**
   * Save logs to file
   */
  saveToFile() {
    const logFilePath = config.logging.logFile;
    const logDir = path.dirname(logFilePath);

    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir, { recursive: true });
    }

    try {
      fs.writeFileSync(
        logFilePath,
        JSON.stringify(this.entries, null, 2),
        "utf-8",
      );
    } catch (error) {
      console.error("Failed to save cost logs:", error.message);
    }
  }

  /**
   * Get total cost
   */
  getTotalCost() {
    return this.entries.reduce((sum, entry) => sum + entry.cost_usd, 0);
  }

  /**
   * Check if within cost limit
   */
  isWithinLimit(limitUsd) {
    return this.getTotalCost() <= limitUsd;
  }

  /**
   * Get recent entries
   */
  getRecentEntries(count = 10) {
    return this.entries.slice(-count).reverse();
  }

  /**
   * Get statistics
   */
  getStats() {
    const successEntries = this.entries.filter((e) => e.status === "success");
    const errorEntries = this.entries.filter((e) => e.status === "error");
    const timeoutEntries = this.entries.filter((e) => e.status === "timeout");
    const rateLimitEntries = this.entries.filter(
      (e) => e.status === "rate_limit",
    );

    const totalInputTokens = this.entries.reduce(
      (sum, e) => sum + e.tokens.input,
      0,
    );
    const totalOutputTokens = this.entries.reduce(
      (sum, e) => sum + e.tokens.output,
      0,
    );

    return {
      totalCalls: this.entries.length,
      successfulCalls: successEntries.length,
      failedCalls: errorEntries.length,
      timeoutCalls: timeoutEntries.length,
      rateLimitedCalls: rateLimitEntries.length,
      totalCost: this.getTotalCost(),
      totalInputTokens,
      totalOutputTokens,
      averageCostPerCall:
        this.entries.length > 0 ? this.getTotalCost() / this.entries.length : 0,
    };
  }

  /**
   * Reset logs (for testing)
   */
  reset() {
    this.entries = [];
    const logFilePath = config.logging.logFile;
    if (fs.existsSync(logFilePath)) {
      fs.unlinkSync(logFilePath);
    }
  }

  /**
   * Export logs as CSV
   */
  exportAsCSV() {
    const headers = [
      "timestamp",
      "endpoint",
      "model",
      "input_tokens",
      "output_tokens",
      "cost_usd",
      "status",
    ];
    const rows = this.entries.map((e) => [
      e.timestamp,
      e.endpoint,
      e.model,
      e.tokens.input,
      e.tokens.output,
      e.cost_usd,
      e.status,
    ]);

    return [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(","))
      .join("\n");
  }
}

export default CostLogger;
