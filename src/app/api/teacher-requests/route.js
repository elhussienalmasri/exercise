import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { TeacherRequest } from "@/models/TeacherRequest";

// GET all teacher requests (Admin only)
export async function GET(req) {
  try {
    const session = await getSessionUser(req);
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized: Admin access required" }, { status: 403 });
    }

    await connectDB();
    const requests = await TeacherRequest.find().sort({ createdAt: -1 });

    return NextResponse.json({ requests });
  } catch (error) {
    console.error("Fetch teacher requests error:", error);
    return NextResponse.json({ error: error.message || "Failed to fetch requests" }, { status: 500 });
  }
}

// POST create a teacher request (Any authenticated student)
export async function POST(req) {
  try {
    const session = await getSessionUser(req);
    if (!session) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const { requestedSubject, qualifications } = await req.json();

    if (!requestedSubject || !qualifications) {
      return NextResponse.json(
        { error: "Subject and qualifications are required" },
        { status: 400 }
      );
    }

    await connectDB();

    // Check if user already has a pending request
    const existingPending = await TeacherRequest.findOne({
      user: session.userId,
      status: "PENDING",
    });

    if (existingPending) {
      return NextResponse.json(
        { error: "You already have a pending teacher role request under review" },
        { status: 400 }
      );
    }

    const teacherRequest = await TeacherRequest.create({
      user: session.userId,
      userName: session.name,
      userEmail: session.email,
      requestedSubject,
      qualifications,
      status: "PENDING",
    });

    return NextResponse.json(
      {
        message: "Teacher role request submitted successfully. Waiting for admin approval.",
        request: teacherRequest,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create teacher request error:", error);
    return NextResponse.json({ error: error.message || "Failed to submit request" }, { status: 500 });
  }
}
