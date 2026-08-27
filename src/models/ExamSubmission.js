import mongoose from "mongoose";

const SubmissionAnswerSchema = new mongoose.Schema({
  questionIndex: {
    type: Number,
    required: true,
  },
  questionText: {
    type: String,
    required: true,
  },
  questionType: {
    type: String,
    enum: ["MCQ", "SHORT_ANSWER"],
    default: "MCQ",
  },
  studentAnswer: {
    type: String,
    default: "",
  },
  correctAnswer: {
    type: String,
    default: "",
  },
  maxPoints: {
    type: Number,
    default: 5,
  },
  awardedPoints: {
    type: Number,
    default: 0,
  },
  isCorrect: {
    type: Boolean,
    default: false,
  },
  aiFeedback: {
    type: String,
    default: "",
  },
  teacherFeedback: {
    type: String,
    default: "",
  },
});

const ExamSubmissionSchema = new mongoose.Schema(
  {
    exam: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      required: true,
    },
    examTitle: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    studentName: {
      type: String,
      required: true,
    },
    studentEmail: {
      type: String,
      required: true,
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    answers: {
      type: [SubmissionAnswerSchema],
      default: [],
    },
    totalAiScore: {
      type: Number,
      default: 0,
    },
    totalPossibleScore: {
      type: Number,
      default: 0,
    },
    percentageScore: {
      type: Number,
      default: 0,
    },
    finalScore: {
      type: Number,
      default: 0,
    },
    overallAiFeedback: {
      type: String,
      default: "",
    },
    teacherRemarks: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: [
        "SUBMITTED",
        "GRADING_IN_PROGRESS",
        "PENDING_TEACHER_APPROVAL",
        "APPROVED",
      ],
      default: "SUBMITTED",
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    gradedAt: {
      type: Date,
    },
    approvedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

export const ExamSubmission =
  mongoose.models.ExamSubmission ||
  mongoose.model("ExamSubmission", ExamSubmissionSchema);
