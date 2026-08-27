# 🎓 AI ExamHub — Exams & Workflows

## 📘 Description

**ExamHub is AI Exam & Learning Management System with Visual Decision Workflows.** AI ExamHub is an AI-powered exam platform for students, teachers, and administrators. Teachers create and review exams, optionally run a visual AI decision workflow before generating questions, and receive AI-generated questions with answers for review before publishing. Students take assigned exams, but their AI-graded results remain locked until the teacher reviews the feedback, adds notes or updates it if needed, and approves the result for release. Administrators review teacher applications and monitor academic activity across exams and submissions.

AI work is handled with Gemini, while Inngest runs background grading and decision-flow executions. Teachers remain in control of final exam and result publishing.

![AI ExamHub Landing Page](./public/images/landing-page.png)

### 🤖 Visual AI Decision Workflows

Teachers can create visual AI workflows with YES/NO decision nodes and action nodes using React Flow. Each decision is executed through Inngest, which follows the matching YES or NO path and records the execution order in the workflow logs. Teachers can test a workflow before using it with AI exam creation. A selected validation workflow can also block exam generation when the source material or required conditions do not meet its rules, then show the teacher a clear message about what must be corrected.

### 🧩 Workflow Examples

The examples below show workflows that teachers can create and view in the editor. Teachers can edit existing decision steps and actions, add new steps, connect their paths, save the workflow, and test it before using it.

#### ✅ Successful Workflow Test

![Successful workflow test](./public/images/workflow-test-success.png)

The **Test Execution** area shows a successful workflow run: each decision step is marked with ✅, and the AI action is marked as executed after generating the exam with answers for teacher review.

#### ❌ Failed Workflow Test

![Failed workflow test](./public/images/workflow-test-fail.png)

The **Test Execution** area shows a failed workflow run: the decision step that did not meet the validation requirements is marked with ❌, and the AI action is not executed.

#### 🔀 Applied Validation Workflow

![Applied validation workflow during exam creation](./public/images/applied-validation-workflow.png)

After the teacher creates and tests the workflow, they can select it in the app before AI generation: matching input allows generation to continue, while input that does not meet the requirements blocks generation and shows a warning.

---

## 🌟 Key Features

- **Role-based access** — Student, Teacher, and Admin portals with authentication and protected actions.
- **Teacher-role applications** — Every new user registers as a Student by default. A user who wants to teach submits a teacher-role request, and an administrator must approve it before that user receives Teacher access.
- **AI exam creation** — Teachers provide a subject, topic, learning concepts, or source material to generate editable exam questions with Gemini.
- **Visual AI decision workflows** — Build visual YES/NO workflows with React Flow.
- **Inngest workflow execution** — Run and track workflows with Inngest.
- **Student exam process** — Students access available exams, answer questions, and submit attempts. Their results stay locked until the teacher reviews, approves, and releases them.
- **Background AI grading** — Inngest processes submitted answers with Gemini and saves feedback for teacher review.
- **Teacher approval** — Teachers review AI-generated grading, adjust it if needed, then approve and release the final result.
- **Admin dashboard** — Administrators see summary counts, review and approve or reject teacher-role requests, and monitor exam oversight, submissions, and average final grades.

## 🛠️ Tech Stack

| Area | Technologies |
| :--- | :--- |
| 🖥️ **Frontend** | Next.js, React, Tailwind CSS, React Flow |
| ⚙️ **Backend** | Next.js Route Handlers |
| 🗄️ **Database** | 🍃 MongoDB, Mongoose |
| 🤖 **AI** | Google Gemini SDK |
| 🔄 **Background Workflows** | Inngest, Inngest Agent Kit |
| 🔐 **Authentication** | JWT, password hashing |

---

## 🚀 Quick Start Guide

### 📦 1. Install Dependencies
```bash
npm install
```

### ⚙️ 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Fill in your MongoDB connection string and Google Gemini API Key:
```env
MONGODB_URI=mongodb://127.0.0.1:27017/ai_exam_system
GEMINI_API_KEY=your_google_gemini_api_key
GEMINI_MODEL=gemini-3.6-flash
JWT_SECRET=ai_exam_system_super_secret_jwt_key_2026
INNGEST_EVENT_KEY=
INNGEST_SIGNING_KEY=
INNGEST_DEV=1
```

### ▶️ 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 🔄 4. Run Inngest Dev Server (For Background Jobs)
In a separate terminal:
```bash
npm run inngest:dev
```
Visit the Inngest Dev Dashboard at [http://localhost:8288](http://localhost:8288) to monitor background AI workflows.

---

## ⚡ Instant Demo Accounts (1-Click Seeder)

You can click the **"⚡ Seed Demo Accounts & Exams"** button on the home page or send a `POST` request to `/api/seed` to generate pre-configured accounts:

| Role | Email | Password | Subject |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@example.com` | `adminpassword` | Full permissions |
| **Teacher (Math)** | `math.teacher@example.com` | `teacherpassword` | Mathematics |
| **Teacher (Chemistry)** | `chem.teacher@example.com` | `teacherpassword` | Chemistry |
| **Student** | `student@example.com` | `studentpassword` | Student |

---

## 📂 Project Architecture

```text
ai-exam-system
├── README.md
├── jsconfig.json
├── next.config.js
├── package-lock.json
├── package.json
├── postcss.config.js
├── public
│   └── images
│       ├── applied-validation-workflow.png
│       ├── landing-page.png
│       ├── workflow-test-fail.png
│       └── workflow-test-success.png
├── src
│   ├── app
│   │   ├── admin
│   │   ├── api
│   │   ├── globals.css
│   │   ├── layout.jsx
│   │   ├── login
│   │   ├── page.jsx
│   │   ├── register
│   │   ├── student
│   │   └── teacher
│   ├── components
│   │   ├── Navbar.jsx
│   │   ├── RequestTeacherModal.jsx
│   │   └── flow
│   ├── inngest
│   │   ├── agent.js
│   │   ├── client.js
│   │   ├── decision-flow.js
│   │   └── functions.js
│   ├── lib
│   │   ├── auth.js
│   │   ├── db.js
│   │   ├── gemini.js
│   │   └── utils.js
│   └── models
│       ├── DecisionFlow.js
│       ├── Exam.js
│       ├── ExamSubmission.js
│       ├── FlowExecution.js
│       ├── TeacherRequest.js
│       └── User.js
└── tailwind.config.js
```
