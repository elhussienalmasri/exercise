import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ExamSubmission } from "@/models/ExamSubmission";

export async function GET(req, { params }) {
  try {
    const { id } = params;
    const session = await getSessionUser(req);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();
    const submission = await ExamSubmission.findById(id).lean();

    if (!submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    }

    const isStudentOwner = submission.student.toString() === session.userId;
    const isTeacherOwner = submission.teacher.toString() === session.userId;
    const isAdmin = session.role === "admin";

    if (!isStudentOwner && !isTeacherOwner && !isAdmin) {
      return NextResponse.json({ error: "Forbidden access" }, { status: 403 });
    }

    // If student and not approved yet, lock the results
    if (isStudentOwner && submission.status !== "APPROVED") {
      return NextResponse.json({
        submission: {
          _id: submission._id,
          exam: submission.exam,
          examTitle: submission.examTitle,
          subject: submission.subject,
          studentName: submission.studentName,
          status: submission.status,
          submittedAt: submission.submittedAt,
          isLocked: true,
          lockMessage:
            "Your exam has been submitted and is currently awaiting review and approval from your teacher. Your results will be released as soon as the teacher approves.",
          answers: submission.answers?.map((a) => ({
            questionIndex: a.questionIndex,
            questionText: a.questionText,
            questionType: a.questionType,
            studentAnswer: a.studentAnswer,
          })),
        },
      });
    }

    return NextResponse.json({ submission: { ...submission, isLocked: false } });
  } catch (error) {
    console.error("Get submission details error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch submission" }, { status: 500 });
  }
}
