import mongoose from "mongoose";

const QuestionSchema = new mongoose.Schema({
  questionText: {
    type: String,
    required: true,
  },
  questionType: {
    type: String,
    enum: ["MCQ", "SHORT_ANSWER"],
    default: "MCQ",
  },
  options: {
    type: [String],
    default: [],
  },
  correctAnswer: {
    type: String,
    required: true,
  },
  explanationRubric: {
    type: String,
    default: "",
  },
  maxPoints: {
    type: Number,
    default: 5,
  },
});

const ExamSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Please provide an exam title"],
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    subject: {
      type: String,
      required: [true, "Please specify the subject"],
      trim: true,
    },
    difficulty: {
      type: String,
      enum: ["EASY", "MEDIUM", "DIFFICULT"],
      default: "MEDIUM",
    },
    teacher: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    teacherName: {
      type: String,
      default: "",
    },
    sourceDocumentName: {
      type: String,
      default: "",
    },
    questions: {
      type: [QuestionSchema],
      default: [],
    },
    totalMarks: {
      type: Number,
      default: 100,
    },
    timeLimitMinutes: {
      type: Number,
      default: 30,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export const Exam = mongoose.models.Exam || mongoose.model("Exam", ExamSchema);
