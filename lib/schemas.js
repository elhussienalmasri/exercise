import { z } from "zod";

/**
 * Input validation schema for book enrichment
 */
const BookInputSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required")
    .max(500, "Title must be less than 500 characters"),
  rating: z.union([
    z.enum(["One", "Two", "Three", "Four", "Five"]),
    z.number().int().min(1).max(5),
  ]),
  price: z.string().optional(),
  stock: z.string().optional(),
});

/**
 * AI Response validation schema
 */
const AIResponseSchema = z.object({
  category: z
    .string()
    .min(1, "Category is required")
    .max(100, "Category must not exceed 100 characters"),
  subcategory: z
    .string()
    .max(100, "Subcategory must not exceed 100 characters"),
  summary: z
    .string()
    .min(10, "Summary must be at least 10 characters")
    .max(150, "Summary must not exceed 150 characters"),
  target_audience: z
    .string()
    .min(3, "Target audience must be at least 3 characters")
    .max(50, "Target audience must not exceed 50 characters"),
  quality_score: z
    .number()
    .min(1, "Quality score must be at least 1")
    .max(10, "Quality score must not exceed 10")
    .int("Quality score must be an integer"),
});

/**
 * Enriched book response schema
 */
const EnrichedBookSchema = z.object({
  original: BookInputSchema,
  enriched: AIResponseSchema,
  metadata: z.object({
    model: z.string(),
    enriched_at: z.string().datetime(),
    cost_usd: z.number().nonnegative(),
  }),
});

/**
 * Cost log entry schema
 */
const CostLogEntrySchema = z.object({
  timestamp: z.string().datetime(),
  endpoint: z.string(),
  model: z.string(),
  tokens: z.object({
    input: z.number().nonnegative(),
    output: z.number().nonnegative(),
  }),
  cost_usd: z.number().nonnegative(),
  status: z.enum(["success", "error", "timeout", "rate_limit"]),
});

/**
 * Input validation schema for quote enrichment
 */
const QuoteInputSchema = z.object({
  text: z
    .string()
    .min(10, "Quote text is required and must be at least 10 characters")
    .max(500, "Quote text must be less than 500 characters"),
  author: z
    .string()
    .min(1, "Author name is required")
    .max(200, "Author name must be less than 200 characters"),
  authorProfile: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

/**
 * AI Response validation schema for quotes
 */
const QuoteAIResponseSchema = z.object({
  tone: z
    .string()
    .min(1, "Tone is required")
    .max(100, "Tone must not exceed 100 characters"),

  category: z
    .string()
    .min(1, "Category is required")
    .max(100, "Category must not exceed 100 characters"),

  target_audience: z
    .string()
    .min(3, "Target audience must be at least 3 characters")
    .max(100, "Target audience must not exceed 100 characters"),

  relevance_score: z
    .number()
    .min(1, "Relevance score must be at least 1")
    .max(10, "Relevance score must not exceed 10")
    .int("Relevance score must be an integer"),

  insight_depth: z
    .string()
    .min(10, "Insight must be at least 10 characters")
    .max(100, "Insight must not exceed 100 characters"),
});
/**
 * Enriched quote response schema
 */
const EnrichedQuoteSchema = z.object({
  original: QuoteInputSchema,
  enriched: QuoteAIResponseSchema,
  metadata: z.object({
    model: z.string(),
    enriched_at: z.string().datetime(),
    cost_usd: z.number().nonnegative(),
  }),
});

export {
  BookInputSchema,
  AIResponseSchema,
  EnrichedBookSchema,
  CostLogEntrySchema,
  QuoteInputSchema,
  QuoteAIResponseSchema,
  EnrichedQuoteSchema,
};
