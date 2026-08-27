import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { ExamSubmission } from "@/models/ExamSubmission";

export async function PATCH(req, { params }) {
  try {
    const { id } = params;
    const session = await getSessionUser(req);

    if (!session || (session.role !== "teacher" && session.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized: Teacher access required" }, { status: 403 });
    }

    const { adjustedAnswers, teacherRemarks, finalScore } = await req.json();

    await connectDB();
    const submission = await ExamSubmission.findById(id);

    if (!submission) {
      return NextResponse.json({ error: "Submission not found" }, { status: 404 });
    }

    if (session.role !== "admin" && submission.teacher.toString() !== session.userId) {
      return NextResponse.json({ error: "Forbidden: You cannot approve another teacher's submissions" }, { status: 403 });
    }

    // Apply any adjustments made by teacher
    if (adjustedAnswers && Array.isArray(adjustedAnswers)) {
      adjustedAnswers.forEach((adj) => {
        const targetAns = submission.answers.find((a) => a.questionIndex === adj.questionIndex);
        if (targetAns) {
          if (typeof adj.awardedPoints === "number") targetAns.awardedPoints = adj.awardedPoints;
          if (adj.teacherFeedback) targetAns.teacherFeedback = adj.teacherFeedback;
        }
      });
    }

    if (typeof finalScore === "number") {
      submission.finalScore = finalScore;
    } else {
      // Recalculate total score
      const newTotal = submission.answers.reduce((sum, a) => sum + (a.awardedPoints || 0), 0);
      submission.finalScore = newTotal;
    }

    if (submission.totalPossibleScore > 0) {
      submission.percentageScore = Math.round((submission.finalScore / submission.totalPossibleScore) * 100);
    }

    if (teacherRemarks !== undefined) {
      submission.teacherRemarks = teacherRemarks;
    }

    submission.status = "APPROVED";
    submission.approvedAt = new Date();

    await submission.save();

    return NextResponse.json({
      message: "Submission approved and published to student successfully!",
      submission,
    });
  } catch (error) {
    console.error("Approve submission error:", error);
    return NextResponse.json({ error: error.message || "Failed to approve submission" }, { status: 500 });
  }
}
