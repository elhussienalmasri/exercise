import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { generateExamQuestionsWithGemini } from "@/lib/gemini";

export async function POST(req) {
  try {
    const session = await getSessionUser(req);
    if (!session || (session.role !== "teacher" && session.role !== "admin")) {
      return NextResponse.json({ error: "Unauthorized: Teacher access required" }, { status: 403 });
    }

    const { subject, topic, documentContent, difficulty, questionCount } = await req.json();

    if (!subject) {
      return NextResponse.json({ error: "Subject is required" }, { status: 400 });
    }

    const questions = await generateExamQuestionsWithGemini({
      subject,
      topic: topic || "",
      documentContent: documentContent || "",
      difficulty: difficulty || "MEDIUM",
      questionCount: Number(questionCount) || 5,
    });

    return NextResponse.json({ questions });
  } catch (error) {
    console.error("AI Exam generation error:", error);
    return NextResponse.json({ error: error.message || "Failed to generate questions" }, { status: 500 });
  }
}
