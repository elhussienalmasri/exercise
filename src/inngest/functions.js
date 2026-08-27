import { inngest } from "./client.js";
import { connectDB } from "../lib/db.js";
import { Exam } from "../models/Exam.js";
import { ExamSubmission } from "../models/ExamSubmission.js";
import { gradeExamWithGemini, generateExamQuestionsWithGemini } from "./agent.js";
import { runDecisionFlow } from "./decision-flow.js";

/**
 * Inngest Function: Automatic AI Grading for Exam Submissions
 * Triggered as soon as a student marks an exam as complete.
 * Multi-step execution via Inngest step.run().
 */
export const gradeExamSubmission = inngest.createFunction(
  {
    id: "grade-exam-submission",
    name: "AI Grade Exam Submission",
    retries: 2,
    triggers: [{ event: "exam/submission.submitted" }],
  },
  async ({ event, step }) => {
    const { submissionId } = event.data;

    // Step 1: Fetch Submission and Exam data
    const submissionData = await step.run("fetch-submission-and-exam", async () => {
      await connectDB();
      const submission = await ExamSubmission.findById(submissionId);
      if (!submission) {
        throw new Error(`Submission not found with ID: ${submissionId}`);
      }

      const exam = await Exam.findById(submission.exam);
      if (!exam) {
        throw new Error(`Exam not found with ID: ${submission.exam}`);
      }

      // Mark status as GRADING_IN_PROGRESS
      submission.status = "GRADING_IN_PROGRESS";
      await submission.save();

      // Prepare inputs for AI Agent
      const questionsAndAnswers = submission.answers.map((ans, idx) => {
        const matchingQuestion = exam.questions[idx] || {};
        return {
          questionIndex: idx,
          questionText: matchingQuestion.questionText || ans.questionText,
          questionType: matchingQuestion.questionType || ans.questionType,
          correctAnswer: matchingQuestion.correctAnswer || "",
          explanationRubric: matchingQuestion.explanationRubric || "",
          maxPoints: matchingQuestion.maxPoints || 5,
          studentAnswer: ans.studentAnswer || "No answer provided",
        };
      });

      return {
        submissionId: submission._id.toString(),
        subject: exam.subject || submission.subject,
        teacherId: exam.teacher.toString(),
        questionsAndAnswers,
      };
    });

    // Step 2: Run AI Agent Evaluation with Gemini 3.6 Flash
    const aiGrading = await step.run("ai-evaluation-agent", async () => {
      const result = await gradeExamWithGemini({
        subject: submissionData.subject,
        questionsAndAnswers: submissionData.questionsAndAnswers,
      });

      return result;
    });

    // Step 3: Save Graded Result with PENDING_TEACHER_APPROVAL status
    const savedSubmission = await step.run("save-graded-result", async () => {
      await connectDB();
      const submission = await ExamSubmission.findById(submissionId);
      if (!submission) throw new Error("Submission not found during save step.");

      // Map AI per-question grading back to answers
      submission.answers.forEach((ans, idx) => {
        const gradeResult = aiGrading.perQuestionGrading.find(
          (g) => g.questionIndex === idx
        ) || {
          awardedPoints: 0,
          isCorrect: false,
          feedback: "Evaluated by AI",
        };

        ans.awardedPoints = gradeResult.awardedPoints;
        ans.isCorrect = gradeResult.isCorrect;
        ans.aiFeedback = gradeResult.feedback;
      });

      submission.totalAiScore = aiGrading.totalAwarded;
      submission.totalPossibleScore = aiGrading.totalPossible;
      submission.percentageScore = aiGrading.percentage;
      submission.finalScore = aiGrading.totalAwarded;
      submission.overallAiFeedback = aiGrading.overallFeedback;
      
      // CRITICAL REQUIREMENT: Student CANNOT see result until teacher approves it!
      submission.status = "PENDING_TEACHER_APPROVAL";
      submission.gradedAt = new Date();

      await submission.save();

      return {
        id: submission._id.toString(),
        status: submission.status,
        totalAiScore: submission.totalAiScore,
        percentageScore: submission.percentageScore,
      };
    });

    // Step 4: Notify Teacher that submission is graded and awaiting approval
    await step.run("notify-teacher", async () => {
      console.log(
        `[NOTIFICATION] Teacher ${submissionData.teacherId} alerted: Submission ${submissionId} for ${submissionData.subject} is AI-graded and ready for review.`
      );
      return {
        notified: true,
        teacherId: submissionData.teacherId,
        submissionId,
      };
    });

    return {
      success: true,
      submissionId,
      status: "PENDING_TEACHER_APPROVAL",
      aiScore: savedSubmission.totalAiScore,
    };
  }
);

/**
 * Inngest Function: Asynchronous Exam Question Generation
 */
export const generateExamQuestions = inngest.createFunction(
  {
    id: "generate-exam-questions",
    name: "AI Generate Exam Questions",
    triggers: [{ event: "exam/generate.requested" }],
  },
  async ({ event, step }) => {
    const { examId, subject, topic, documentContent, difficulty, questionCount } = event.data;

    // Step 1: AI Question Generation
    const questions = await step.run("ai-generate-questions", async () => {
      return await generateExamQuestionsWithGemini({
        subject,
        topic,
        documentContent,
        difficulty,
        questionCount,
      });
    });

    // Step 2: Save to Exam record
    const updatedExam = await step.run("save-exam-questions", async () => {
      await connectDB();
      const exam = await Exam.findById(examId);
      if (!exam) throw new Error(`Exam not found with ID: ${examId}`);

      exam.questions = questions;
      exam.totalMarks = questions.reduce((sum, q) => sum + (q.maxPoints || 5), 0);
      await exam.save();

      return {
        id: exam._id.toString(),
        questionCount: questions.length,
        totalMarks: exam.totalMarks,
      };
    });

    return {
      success: true,
      examId,
      questionCount: updatedExam.questionCount,
    };
  }
);

export const inngestFunctions = [gradeExamSubmission, generateExamQuestions, runDecisionFlow];
