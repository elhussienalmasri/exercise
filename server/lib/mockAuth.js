import { randomUUID } from "crypto";

const sessions = new Map();

export const createMockSession = () => {
  const token = randomUUID();
  const visitor = {
    id: process.env.MOCK_VISITOR_ID || "00000000-0000-4000-8000-000000000001",
    email: process.env.MOCK_VISITOR_EMAIL || "mock@example.test",
  };

  sessions.set(token, visitor);
  return { token, visitor };
};

export const getMockVisitor = (token) => sessions.get(token);