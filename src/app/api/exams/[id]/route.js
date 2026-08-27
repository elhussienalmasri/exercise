import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Exam } from "@/models/Exam";

export async function GET(req, { params }) {
  try {
    const { id } = params;
    const session = await getSessionUser(req);

    await connectDB();
    const exam = await Exam.findById(id);

    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    const isTeacherOwner = session && session.userId === exam.teacher.toString();
    const isAdmin = session && session.role === "admin";

    // If student or unauthorized, strip the answers
    if (!isTeacherOwner && !isAdmin) {
      const sanitizedQuestions = exam.questions.map((q) => ({
        _id: q._id,
        questionText: q.questionText,
        questionType: q.questionType,
        options: q.options,
        maxPoints: q.maxPoints,
      }));

      const safeExam = exam.toObject();
      safeExam.questions = sanitizedQuestions;
      return NextResponse.json({ exam: safeExam });
    }

    return NextResponse.json({ exam });
  } catch (error) {
    console.error("Get exam details error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch exam" }, { status: 500 });
  }
}

export async function PUT(req, { params }) {
  try {
    const { id } = params;
    const session = await getSessionUser(req);

    if (!session || (session.role !== "teacher" && session.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectDB();
    const exam = await Exam.findById(id);

    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    if (session.role !== "admin" && exam.teacher.toString() !== session.userId) {
      return NextResponse.json({ error: "Forbidden: You cannot edit another teacher's exam" }, { status: 403 });
    }

    const body = await req.json();
    if (body.questions) {
      body.totalMarks = body.questions.reduce((sum, q) => sum + Number(q.maxPoints || 5), 0);
    }

    Object.assign(exam, body);
    await exam.save();

    return NextResponse.json({ message: "Exam updated successfully", exam });
  } catch (error) {
    console.error("Update exam error:", error);
    return NextResponse.json({ error: error.message || "Failed to update exam" }, { status: 500 });
  }
}

export async function DELETE(req, { params }) {
  try {
    const { id } = params;
    const session = await getSessionUser(req);

    if (!session || (session.role !== "teacher" && session.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await connectDB();
    const exam = await Exam.findById(id);

    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    if (session.role !== "admin" && exam.teacher.toString() !== session.userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await Exam.findByIdAndDelete(id);

    return NextResponse.json({ message: "Exam deleted successfully" });
  } catch (error) {
    console.error("Delete exam error:", error);
    return NextResponse.json({ error: error.message || "Failed to delete exam" }, { status: 500 });
  }
}
