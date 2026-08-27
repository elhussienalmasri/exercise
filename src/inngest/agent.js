import { createAgent } from "@inngest/agent-kit";
import { gradeExamWithGemini, generateExamQuestionsWithGemini } from "../lib/gemini.js";

// AI Grading Agent using Inngest Agent Kit
export const gradingAgent = createAgent({
  name: "Exam Grading Agent",
  description: "Evaluates student answers against question rubrics, assigns marks, and generates detailed educational feedback.",
  system: `You are an expert academic evaluator. Analyze student answers carefully, score them accurately based on provided rubrics, and provide constructive and clear explanations.`,
});

// AI Exam Generator Agent using Inngest Agent Kit
export const examGeneratorAgent = createAgent({
  name: "Exam Generator Agent",
  description: "Generates comprehensive examination questions from reference documents or syllabus topics with multiple choice and short answer questions.",
  system: `You are an academic curriculum director and examiner. Design rigorous, well-formatted questions matching specified difficulty and subject criteria.`,
});

export { gradeExamWithGemini, generateExamQuestionsWithGemini };
