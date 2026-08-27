import mongoose from "mongoose";

const TeacherRequestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    userName: {
      type: String,
      required: true,
    },
    userEmail: {
      type: String,
      required: true,
    },
    requestedSubject: {
      type: String,
      required: [true, "Please specify the subject you wish to teach"],
      trim: true,
    },
    qualifications: {
      type: String,
      required: [true, "Please describe your qualifications or background"],
    },
    status: {
      type: String,
      enum: ["PENDING", "APPROVED", "REJECTED"],
      default: "PENDING",
    },
    adminNotes: {
      type: String,
      default: "",
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    reviewedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

export const TeacherRequest =
  mongoose.models.TeacherRequest ||
  mongoose.model("TeacherRequest", TeacherRequestSchema);
