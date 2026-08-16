# Job Card

## 1. Book Enrichment with LLM

### What it does

Enriches book records by using an LLM to automatically generate a category, subcategory, summary, and quality score.

### Input

```json
{
  "title": "string (1-500 characters)",
  "rating": "one of [One, Two, Three, Four, Five]",
  "price": "string (optional, e.g., '£54.23')",
  "stock": "string (optional, e.g., 'In Stock')"
}
```

### Output

```json
{
  "category": "one of [Fiction, Fantasy, Mystery, Science Fiction, Biography, History, Science, Mathematics, Self-Help, Business, Philosophy, Technology, Other]",
  "subcategory": "string (must belong to the selected category, or empty string if no suitable subcategory, e.g., 'Physics' for Science)",
  "summary": "string (max 150 characters, one-sentence summary)",
  "quality_score": "number (1-10, based on rating and title quality)"
}
```

## 2. Quote Enrichment with LLM

### What it does

Enriches quote records by using an LLM to automatically generate a tone, category, relevance score, insight depth, and target audience.

### Input

```json
{
  "text": "string",
  "author": "string",
  "tags": "string or array"
}
```

### Output

```json
{
  "tone": "one of [Inspirational, Philosophical, Humorous, Dark, Motivational, Reflective, Poetic, Sarcastic]",
  "category": "one of [Wisdom, Love, Life, Motivation, Humor, Success, Courage, Friendship, Knowledge, Other]",
  "relevance_score": "number (1-10)",
  "insight_depth": "string (10-100 characters)",
  "target_audience": "string (one sentence describing who the quote is most suitable or relevant for, e.g., Teachers, Engineers, Students, Entrepreneurs, Writers, or people going through a specific life situation)"
}
```
