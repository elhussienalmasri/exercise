import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { Exam } from "@/models/Exam";
import { TeacherRequest } from "@/models/TeacherRequest";
import { hashPassword } from "@/lib/auth";

export async function POST() {
  try {
    await connectDB();

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: "admin@example.com" });
    if (existingAdmin) {
      return NextResponse.json({
        message: "Database is already seeded!",
        demoAccounts: [
          { role: "Admin", email: "admin@example.com", password: "adminpassword" },
          { role: "Teacher (Math)", email: "math.teacher@example.com", password: "teacherpassword" },
          { role: "Teacher (Chemistry)", email: "chem.teacher@example.com", password: "teacherpassword" },
          { role: "Student", email: "student@example.com", password: "studentpassword" },
        ],
      });
    }

    const defaultPassword = await hashPassword("teacherpassword");
    const adminPassword = await hashPassword("adminpassword");
    const studentPassword = await hashPassword("studentpassword");

    // 1. Create Admin
    const admin = await User.create({
      name: "Admin Director",
      email: "admin@example.com",
      password: adminPassword,
      role: "admin",
    });

    // 2. Create Math Teacher
    const mathTeacher = await User.create({
      name: "Dr. John Math",
      email: "math.teacher@example.com",
      password: defaultPassword,
      role: "teacher",
      assignedSubject: "Mathematics",
    });

    // 3. Create Chemistry Teacher
    const chemTeacher = await User.create({
      name: "Prof. Robert Chem",
      email: "chem.teacher@example.com",
      password: defaultPassword,
      role: "teacher",
      assignedSubject: "Chemistry",
    });

    // 4. Create Student
    const student = await User.create({
      name: "Alex Student",
      email: "student@example.com",
      password: studentPassword,
      role: "student",
    });

    // 5. Create Sample Pending Teacher Request
    await TeacherRequest.create({
      user: student._id,
      userName: student.name,
      userEmail: student.email,
      requestedSubject: "Physics",
      qualifications: "B.Sc in Physics with 3 years tutoring experience in classical mechanics and electromagnetism.",
      status: "PENDING",
    });

    // 6. Create Sample Mathematics Exam
    await Exam.create({
      title: "Calculus & Linear Algebra Midterm",
      description: "Comprehensive exam covering limits, derivatives, integrals, and matrix operations.",
      subject: "Mathematics",
      difficulty: "MEDIUM",
      teacher: mathTeacher._id,
      teacherName: mathTeacher.name,
      isPublished: true,
      timeLimitMinutes: 20,
      totalMarks: 30,
      questions: [
        {
          questionText: "What is the derivative of f(x) = 3x^2 + 5x - 7?",
          questionType: "MCQ",
          options: ["A) 6x + 5", "B) 3x + 5", "C) 6x - 7", "D) 6x^2 + 5"],
          correctAnswer: "A) 6x + 5",
          explanationRubric: "Using power rule: d/dx(3x^2) = 6x, d/dx(5x) = 5, d/dx(-7) = 0. Sum is 6x + 5.",
          maxPoints: 5,
        },
        {
          questionText: "What is the value of the definite integral ∫ from 0 to 2 of (2x) dx?",
          questionType: "MCQ",
          options: ["A) 2", "B) 4", "C) 8", "D) 1"],
          correctAnswer: "B) 4",
          explanationRubric: "Antiderivative of 2x is x^2. Evaluated from 0 to 2: 2^2 - 0^2 = 4.",
          maxPoints: 5,
        },
        {
          questionText: "Explain what an eigenvalue and eigenvector of a matrix represent geometrically.",
          questionType: "SHORT_ANSWER",
          options: [],
          correctAnswer: "An eigenvector is a non-zero vector whose direction remains unchanged when a linear transformation is applied, and the eigenvalue is the scalar factor by which it is stretched or compressed.",
          explanationRubric: "Full marks for mentioning: vector does not change direction, scalar factor scaling (lambda), and linear transformation (Av = lambda * v).",
          maxPoints: 10,
        },
        {
          questionText: "State the Fundamental Theorem of Calculus and briefly explain its significance.",
          questionType: "SHORT_ANSWER",
          options: [],
          correctAnswer: "The Fundamental Theorem of Calculus links differentiation and integration, stating that integration is the reverse process of differentiation.",
          explanationRubric: "Points awarded for: connection between derivative and integral, evaluating definite integrals using antiderivatives.",
          maxPoints: 10,
        },
      ],
    });

    // 7. Create Sample Chemistry Exam
    await Exam.create({
      title: "Organic Chemistry & Molecular Bonds",
      description: "Exam assessing functional groups, hybridization, and chemical reaction mechanisms.",
      subject: "Chemistry",
      difficulty: "DIFFICULT",
      teacher: chemTeacher._id,
      teacherName: chemTeacher.name,
      isPublished: true,
      timeLimitMinutes: 25,
      totalMarks: 25,
      questions: [
        {
          questionText: "Which type of hybridization is present in the carbon atoms of benzene (C6H6)?",
          questionType: "MCQ",
          options: ["A) sp", "B) sp2", "C) sp3", "D) sp3d"],
          correctAnswer: "B) sp2",
          explanationRubric: "Each carbon in benzene forms three sigma bonds (two with adjacent carbons, one with hydrogen) in a planar hexagonal ring, resulting in sp2 hybridization.",
          maxPoints: 5,
        },
        {
          questionText: "Explain Le Chatelier's Principle and how increasing pressure affects a gaseous equilibrium reaction.",
          questionType: "SHORT_ANSWER",
          options: [],
          correctAnswer: "If a system at equilibrium is disturbed, it shifts to counteract the disturbance. Increasing pressure shifts the reaction toward the side with fewer moles of gas.",
          explanationRubric: "Criteria: defines shift to counteract change, explains effect of pressure favoring fewer gas molecules.",
          maxPoints: 10,
        },
        {
          questionText: "Define an electrophile and a nucleophile, providing one chemical example of each.",
          questionType: "SHORT_ANSWER",
          options: [],
          correctAnswer: "An electrophile is an electron-pair acceptor (e.g. H+, NO2+), while a nucleophile is an electron-pair donor (e.g. OH-, NH3, H2O).",
          explanationRubric: "Criteria: electron donor/acceptor definition, correct examples provided.",
          maxPoints: 10,
        },
      ],
    });

    return NextResponse.json({
      message: "Database seeded successfully with demo users and sample exams!",
      demoAccounts: [
        { role: "Admin", email: "admin@example.com", password: "adminpassword" },
        { role: "Teacher (Math)", email: "math.teacher@example.com", password: "teacherpassword" },
        { role: "Teacher (Chemistry)", email: "chem.teacher@example.com", password: "teacherpassword" },
        { role: "Student", email: "student@example.com", password: "studentpassword" },
      ],
    });
  } catch (error) {
    console.error("Database seed error:", error);
    return NextResponse.json({ error: error.message || "Failed to seed database" }, { status: 500 });
  }
}
