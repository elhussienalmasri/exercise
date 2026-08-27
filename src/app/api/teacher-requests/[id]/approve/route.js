import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { TeacherRequest } from "@/models/TeacherRequest";
import { User } from "@/models/User";

export async function PATCH(req, { params }) {
  try {
    const session = await getSessionUser(req);
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized: Admin access required" }, { status: 403 });
    }

    const { id } = params;
    const { action, adminNotes } = await req.json(); // action: "APPROVE" | "REJECT"

    if (!["APPROVE", "REJECT"].includes(action)) {
      return NextResponse.json({ error: "Invalid action. Must be APPROVE or REJECT" }, { status: 400 });
    }

    await connectDB();

    const teacherReq = await TeacherRequest.findById(id);
    if (!teacherReq) {
      return NextResponse.json({ error: "Teacher request not found" }, { status: 404 });
    }

    if (action === "APPROVE") {
      teacherReq.status = "APPROVED";
      teacherReq.adminNotes = adminNotes || "Approved by Administrator";
      teacherReq.reviewedBy = session.userId;
      teacherReq.reviewedAt = new Date();
      await teacherReq.save();

      // Update User role and subject
      const user = await User.findById(teacherReq.user);
      if (user) {
        user.role = "teacher";
        user.assignedSubject = teacherReq.requestedSubject;
        await user.save();
      }

      return NextResponse.json({
        message: `Teacher request approved. ${teacherReq.userName} is now a Teacher for ${teacherReq.requestedSubject}.`,
        request: teacherReq,
      });
    } else {
      teacherReq.status = "REJECTED";
      teacherReq.adminNotes = adminNotes || "Rejected by Administrator";
      teacherReq.reviewedBy = session.userId;
      teacherReq.reviewedAt = new Date();
      await teacherReq.save();

      return NextResponse.json({
        message: "Teacher request rejected.",
        request: teacherReq,
      });
    }
  } catch (error) {
    console.error("Approve teacher request error:", error);
    return NextResponse.json({ error: error.message || "Failed to update request" }, { status: 500 });
  }
}
