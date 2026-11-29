import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

const m = vi.hoisted(() => ({
  getUser: vi.fn(),
  runPrompt: vi.fn(),
  connectDB: vi.fn(),
  findOne: vi.fn(),
  deleteProblem: vi.fn(),
  deleteProblems: vi.fn(),
  count: vi.fn(),
  create: vi.fn(),
  deleteAttempts: vi.fn(),
  findUser: vi.fn(),
  updateUser: vi.fn(),
  deleteUser: vi.fn(),
}));

vi.mock("@/lib/auth", () => ({ getUserFromCookies: m.getUser }));
vi.mock("@/lib/aiClient", () => ({ runPrompt: m.runPrompt }));
vi.mock("@/lib/db", () => ({ default: m.connectDB }));
vi.mock("@/models/Problems", () => ({
  default: {
    findOne: m.findOne,
    deleteOne: m.deleteProblem,
    deleteMany: m.deleteProblems,
  },
}));
vi.mock("@/models/Attempts", () => ({
  default: {
    countDocuments: m.count,
    create: m.create,
    deleteMany: m.deleteAttempts,
  },
}));
vi.mock("@/models/Users", () => ({
  default: () => ({
    findById: m.findUser,
    findByIdAndUpdate: m.updateUser,
    findByIdAndDelete: m.deleteUser,
  }),
}));

import { POST } from "@/app/api/problem/validate/[slug]/route";
import { DELETE as deleteProgress } from "@/app/api/progress/delete/route";
import { DELETE as deleteAccount } from "@/app/api/user/delete/route";

const USER_ID = "507f1f77bcf86cd799439011";

function submit(code: unknown) {
  const req = new NextRequest("http://localhost/api/problem/validate/two-sum", {
    method: "POST",
    body: JSON.stringify({ code }),
    headers: { "Content-Type": "application/json" },
  });
  return POST(req, { params: Promise.resolve({ slug: "two-sum" }) });
}

let problem: { iteration: number; correct: number; dueDate: Date; save: () => void };
let learner: { xp: number; level: number; masteryCount: number; save: () => void };

beforeEach(() => {
  vi.resetAllMocks();
  problem = { iteration: 0, correct: 0, dueDate: new Date(0), save: vi.fn() };
  learner = { xp: 0, level: 2, masteryCount: 0, save: vi.fn() };
  m.getUser.mockResolvedValue({ id: USER_ID });
  m.findOne.mockResolvedValue(problem);
  m.findUser.mockResolvedValue(learner);
  m.count.mockResolvedValue(0);
  m.runPrompt.mockResolvedValue({ verdict: "Correct" });
});

describe("AI evaluation", () => {
  it("FR-2.1: accepts a valid verdict and adds XP", async () => {
    const res = await submit("int main() {}");
    expect(res.status).toBe(200);
    expect(learner.xp).toBe(5);
  });

  it("FR-2.1: rejects an unknown verdict without changing data", async () => {
    m.runPrompt.mockResolvedValue({ verdict: "Looks good" });
    const res = await submit("int main() {}");
    expect(res.status).toBe(502);
    expect(m.create).not.toHaveBeenCalled();
    expect(problem.save).not.toHaveBeenCalled();
    expect(learner.xp).toBe(0);
  });

  it.each(["", "   ", 123])("FR-2.2: rejects input %j", async (code) => {
    const res = await submit(code);
    expect(res.status).toBe(400);
    expect(m.runPrompt).not.toHaveBeenCalled();
  });

  it("FR-2.2: rejects code over 20,000 characters", async () => {
    const res = await submit("a".repeat(20001));
    expect(res.status).toBe(413);
    expect(m.runPrompt).not.toHaveBeenCalled();
  });

  it("FR-2.4: blocks the 11th evaluation in an hour", async () => {
    m.count.mockResolvedValue(10);
    const res = await submit("int main() {}");
    expect(res.status).toBe(429);
    expect(m.runPrompt).not.toHaveBeenCalled();
  });

  it("FR-2.7: stores the result", async () => {
    await submit("int main() {}");
    expect(m.create).toHaveBeenCalledWith(
      expect.objectContaining({ slug: "two-sum", verdict: "Correct" })
    );
  });
});

describe("FR-2.11: deleting attempts", () => {
  it("removes attempts when progress is deleted", async () => {
    await deleteProgress();
    expect(m.deleteAttempts).toHaveBeenCalledWith({ userId: USER_ID });
  });

  it("removes attempts when the account is deleted", async () => {
    await deleteAccount();
    expect(m.deleteAttempts).toHaveBeenCalledWith({ userId: USER_ID });
  });
});
