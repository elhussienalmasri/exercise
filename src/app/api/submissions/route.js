import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Exam } from "@/models/Exam";
import { ExamSubmission } from "@/models/ExamSubmission";
import { inngest } from "@/inngest/client";

// GET submissions
export async function GET(req) {
  try {
    const session = await getSessionUser(req);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const { searchParams } = new URL(req.url);
    const examId = searchParams.get("examId");

    let query = {};

    if (session.role === "student") {
      query.student = session.userId;
    } else if (session.role === "teacher") {
      query.teacher = session.userId;
    }

    if (examId) {
      query.exam = examId;
    }

    const submissions = await ExamSubmission.find(query)
      .sort({ createdAt: -1 })
      .lean();

    // Mask unapproved scores for students
    const sanitizedSubmissions = submissions.map((sub) => {
      if (session.role === "student" && sub.status !== "APPROVED") {
        return {
          ...sub,
          totalAiScore: undefined,
          percentageScore: undefined,
          finalScore: undefined,
          overallAiFeedback: undefined,
          answers: sub.answers?.map((a) => ({
            questionIndex: a.questionIndex,
            questionText: a.questionText,
            questionType: a.questionType,
            studentAnswer: a.studentAnswer,
          })),
        };
      }
      return sub;
    });

    return NextResponse.json({ submissions: sanitizedSubmissions });
  } catch (error) {
    console.error("Fetch submissions error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch submissions" }, { status: 500 });
  }
}

// POST submit exam answers (by Student)
export async function POST(req) {
  try {
    const session = await getSessionUser(req);
    if (!session) {
      return NextResponse.json({ error: "Authentication required to submit exam" }, { status: 401 });
    }

    const { examId, answers } = await req.json();

    if (!examId || !answers || !Array.isArray(answers)) {
      return NextResponse.json(
        { error: "Invalid submission data" },
        { status: 400 }
      );
    }

    await connectDB();

    const exam = await Exam.findById(examId);
    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    if (!exam.isPublished) {
      return NextResponse.json({ error: "This exam is not active or published" }, { status: 400 });
    }

    // Format answers array
    const formattedAnswers = exam.questions.map((q, idx) => {
      const studentAns = answers.find((a) => a.questionIndex === idx)?.studentAnswer || "";
      return {
        questionIndex: idx,
        questionText: q.questionText,
        questionType: q.questionType,
        studentAnswer: studentAns,
        correctAnswer: q.correctAnswer,
        maxPoints: q.maxPoints || 5,
        awardedPoints: 0,
        isCorrect: false,
        aiFeedback: "",
      };
    });

    const submission = await ExamSubmission.create({
      exam: exam._id,
      examTitle: exam.title,
      subject: exam.subject,
      student: session.userId,
      studentName: session.name,
      studentEmail: session.email,
      teacher: exam.teacher,
      answers: formattedAnswers,
      totalPossibleScore: exam.totalMarks || 100,
      status: "SUBMITTED",
      submittedAt: new Date(),
    });

    // TRIGGER INNGEST BACKGROUND WORKFLOW FOR AI GRADING
    try {
      await inngest.send({
        name: "exam/submission.submitted",
        data: {
          submissionId: submission._id.toString(),
          examId: exam._id.toString(),
          studentId: session.userId,
        },
      });
    } catch (inngestError) {
      console.warn("Inngest send event warning (local dev fallback):", inngestError.message);
    }

    return NextResponse.json(
      {
        message: "Exam submitted successfully! AI grading workflow is running in background.",
        submissionId: submission._id,
        status: submission.status,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Exam submission error:", error);
    return NextResponse.json({ error: error.message || "Failed to submit exam" }, { status: 500 });
  }
}
