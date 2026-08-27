import "./globals.css";

export const metadata = {
  title: "AI Exam System | Inngest & Gemini",
  description:
    "AI-powered Exam Management System with Inngest Agent Kit, automated multi-step Gemini grading, and teacher-in-the-loop review.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body className="bg-gray-950 text-gray-100 min-h-screen antialiased selection:bg-blue-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
