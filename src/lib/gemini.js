import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = process.env.GEMINI_API_KEY || "";
const MODEL_NAME = process.env.GEMINI_MODEL || "gemini-3.6-flash";

function getGenAI() {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is not defined in your environment variables.");
  }
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
}

export async function generateExamQuestionsWithGemini({
  subject,
  topic = "",
  documentContent = "",
  difficulty = "MEDIUM",
  questionCount = 5,
}) {
  const genAI = getGenAI();
  const model = genAI.getGenerativeModel({ model: MODEL_NAME });

  const prompt = `You are an expert university professor and exam maker in the subject: "${subject}".
Create exactly ${questionCount} high quality exam questions.

Parameters:
- Subject: ${subject}
- Difficulty: ${difficulty} (EASY, MEDIUM, or DIFFICULT)
- Topic / Focus: ${topic || "General syllabus for " + subject}
${documentContent ? `- Reference Document / Syllabus Notes:\n"""\n${documentContent.slice(0, 8000)}\n"""` : ""}

Requirements:
1. Provide a mix of Multiple Choice Questions (MCQ) and Short Answer conceptual questions.
2. For MCQ questions, provide 4 options labeled A, B, C, D and explicitly state the correct option.
3. For Short Answer questions, provide a model answer and key scoring criteria.
4. Assign reasonable maxPoints (e.g., 5 for MCQ, 10 for Short Answer).
5. Return ONLY a valid JSON array matching this format without any markdown backticks:

[
  {
    "questionText": "What is the primary function of mitochondria?",
    "questionType": "MCQ",
    "options": ["A) Protein synthesis", "B) ATP production (Cellular Energy)", "C) Lipid storage", "D) DNA replication"],
    "correctAnswer": "B) ATP production (Cellular Energy)",
    "explanationRubric": "Mitochondria generate most of the chemical energy needed to power biochemical reactions via ATP.",
    "maxPoints": 5
  },
  {
    "questionText": "Explain the concept of entropy in thermodynamics.",
    "questionType": "SHORT_ANSWER",
    "options": [],
    "correctAnswer": "Entropy is a measure of randomness or disorder in a closed thermodynamic system.",
    "explanationRubric": "Full marks: mentions measure of disorder/randomness, connection to second law of thermodynamics, and irreversible processes.",
    "maxPoints": 10
  }
]`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text().trim();

  let cleanJson = responseText;
  if (cleanJson.startsWith("```json")) {
    cleanJson = cleanJson.replace(/^```json\s*/, "").replace(/\s*```$/, "");
  } else if (cleanJson.startsWith("```")) {
    cleanJson = cleanJson.replace(/^```\s*/, "").replace(/\s*```$/, "");
  }

  try {
    const questions = JSON.parse(cleanJson);
    return questions;
  } catch (error) {
    console.error("Failed to parse Gemini output:", responseText);
    throw new Error("Could not parse AI response as JSON. Please retry.");
  }
}

export async function gradeExamWithGemini({ subject, questionsAndAnswers }) {
  const genAI = getGenAI();
  const model = genAI.getGenerativeModel({ model: MODEL_NAME });

  const prompt = `You are an academic grader and professor in ${subject}.
Evaluate the student's submission carefully against the provided questions, rubrics, and correct answers.

Questions & Student Answers:
${JSON.stringify(questionsAndAnswers, null, 2)}

Instructions:
1. For MCQ: If the student chosen answer matches the correct answer, award full points. Otherwise award 0.
2. For Short Answer: Compare student answer to the rubric and model answer. Award partial or full points (0 to maxPoints).
3. Provide constructive, encouraging, educational feedback for every question.
4. Provide a constructive summary overall feedback.
5. Return ONLY a valid JSON object matching this schema with NO markdown codeblocks:

{
  "perQuestionGrading": [
    {
      "questionIndex": 0,
      "awardedPoints": 5,
      "maxPoints": 5,
      "isCorrect": true,
      "feedback": "Correct selection and reasoning."
    }
  ],
  "overallFeedback": "Strong performance demonstrating solid understanding."
}`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text().trim();

  let cleanJson = responseText;
  if (cleanJson.startsWith("```json")) {
    cleanJson = cleanJson.replace(/^```json\s*/, "").replace(/\s*```$/, "");
  } else if (cleanJson.startsWith("```")) {
    cleanJson = cleanJson.replace(/^```\s*/, "").replace(/\s*```$/, "");
  }

  const parsed = JSON.parse(cleanJson);

  let totalAwarded = 0;
  let totalPossible = 0;

  if (Array.isArray(parsed.perQuestionGrading)) {
    for (const q of parsed.perQuestionGrading) {
      totalAwarded += Number(q.awardedPoints || 0);
      totalPossible += Number(q.maxPoints || 0);
    }
  }

  const percentage = totalPossible > 0 ? Math.round((totalAwarded / totalPossible) * 100) : 0;

  return {
    totalAwarded,
    totalPossible,
    percentage,
    overallFeedback: parsed.overallFeedback || "Grading completed.",
    perQuestionGrading: parsed.perQuestionGrading || [],
  };
}

/**
 * Evaluates one Decision Flow node. Deliberately accepts no output other than
 * YES or NO so graph routing is deterministic and safe to validate.
 */
export async function decideYesNoWithGemini({ prompt, input, history = [] }) {
  const model = getGenAI().getGenerativeModel({ model: MODEL_NAME });
  const previousDecisions = history.length
    ? history.map((item) => `${item.nodeLabel}: ${item.decision}`).join("\n")
    : "No previous decisions.";

  const result = await model.generateContent(`You are a binary workflow decision engine.
Return exactly one uppercase word: YES or NO. Do not explain, add punctuation, markdown, or any other text.

Decision rule:
${prompt}

Workflow input:
${input}

Previous decisions:
${previousDecisions}`);

  const decision = result.response.text().trim();
  if (decision !== "YES" && decision !== "NO") {
    throw new Error(`Gemini returned an invalid decision: "${decision}". Expected exactly YES or NO.`);
  }
  return decision;
}

export async function runActionWithGemini({ instruction, input, history = [] }) {
  const model = getGenAI().getGenerativeModel({ model: MODEL_NAME });
  const previousSteps = history.length
    ? history.map((item) => `${item.nodeLabel}: ${item.output || item.decision || "completed"}`).join("\n")
    : "No previous workflow steps.";
  const result = await model.generateContent(`You are executing one AI workflow action.
Follow the instruction faithfully and return the useful result only.

Action instruction:
${instruction}

Workflow input:
${input}

Previous workflow steps:
${previousSteps}`);
  return result.response.text().trim();
}
