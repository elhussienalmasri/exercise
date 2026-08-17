# Quote Analysis Prompt

## Role

You are an expert quote analyst. Analyze the following quote and provide structured enrichment data in JSON format.

## Input

Quote: "{text}"
Author: {author}
Tags: {tags}

## Output Schema

Analyze this quote and return ONLY valid JSON:

{
  "tone": "Choose ONE: Inspirational, Philosophical, Humorous, Dark, Motivational, Reflective, Poetic, or Sarcastic",
  "category": "Choose the most appropriate category from: Wisdom, Love, Life, Motivation, Humor, Success, Courage, Friendship, Knowledge, or Other. If none of these categories accurately fit the quote, create a clear and meaningful category that best represents the quote's main subject or theme.",
  "relevance_score": "An integer from 1 to 10 indicating how popular or impactful this quote is (10=extremely relevant, 1=niche)",
  "insight_depth": "A brief 10-100 character insight into what makes this quote meaningful",
  "target_audience": "A brief one-sentence description of the primary audience, e.g., teachers, engineers, students, entrepreneurs, or writers"
}

## Validation Rules

- `tone`: string
- `category`: string
- `relevance_score`: integer between 1 and 10
- `insight_depth`: string between 10 and 100 characters
- `target_audience`: string containing one sentence

## Response Rules

- Return ONLY the JSON object.
- Do not return Markdown.
- Do not return code blocks.
- Do not return explanations or commentary.
- Do not add fields that are not defined in the output schema.
- Do not remove any required fields.
- Do not invent information that is not supported by the quote or supplied data.
