import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Exam } from "@/models/Exam";

// GET exams (for students: published exams; for teachers: their own created exams; for admin: all)
export async function GET(req) {
  try {
    const session = await getSessionUser(req);
    await connectDB();

    const { searchParams } = new URL(req.url);
    const filterMine = searchParams.get("mine") === "true";
    const subject = searchParams.get("subject");

    let query = {};

    if (session?.role === "teacher" && filterMine) {
      query.teacher = session.userId;
    } else if (session?.role === "student" || !session) {
      query.isPublished = true;
    }

    if (subject) {
      query.subject = { $regex: new RegExp(subject, "i") };
    }

    const exams = await Exam.find(query)
      .select("-questions.correctAnswer -questions.explanationRubric") // Keep answer key secret in list
      .sort({ createdAt: -1 });

    return NextResponse.json({ exams });
  } catch (error) {
    console.error("Fetch exams error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch exams" }, { status: 500 });
  }
}

// POST create a new exam
export async function POST(req) {
  try {
    const session = await getSessionUser(req);
    if (!session || (session.role !== "teacher" && session.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized: Teacher access required" }, { status: 403 });
    }

    const {
      title,
      description,
      subject,
      difficulty,
      questions,
      timeLimitMinutes,
      isPublished,
      sourceDocumentName,
    } = await req.json();

    if (!title || !subject || !questions || questions.length === 0) {
      return NextResponse.json(
        { error: "Title, subject, and at least one question are required" },
        { status: 400 }
      );
    }

    await connectDB();

    const totalMarks = questions.reduce((sum, q) => sum + Number(q.maxPoints || 5), 0);

    const exam = await Exam.create({
      title,
      description: description || "",
      subject,
      difficulty: difficulty || "MEDIUM",
      teacher: session.userId,
      teacherName: session.name,
      sourceDocumentName: sourceDocumentName || "",
      questions,
      totalMarks,
      timeLimitMinutes: Number(timeLimitMinutes) || 30,
      isPublished: Boolean(isPublished),
    });

    return NextResponse.json(
      { message: "Exam created successfully", exam },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create exam error:", error);
    return NextResponse.json({ error: error.message || "Failed to create exam" }, { status: 500 });
  }
}
