import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getUserFromCookies } from "@/lib/auth";
import connectDB from "@/lib/db";
import getUserModel from "@/models/Users";
import Problems from "@/models/Problems";
import Attempt from "@/models/Attempts";
import { buildDashboardPayload } from "@/lib/dashboard";

export async function GET() {
  try {
    const sessionUser = await getUserFromCookies();
    if (!sessionUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const User = getUserModel();
    const userObjectId = new mongoose.Types.ObjectId(sessionUser.id);

    const [userDoc, problemsInQueue, recentAttempts] = await Promise.all([
      User.findById(sessionUser.id)
        .select(
          "username firstName xp problemsAdded masteryCount streak maxStreak"
        )
        .lean(),
      Problems.find({ userId: userObjectId }).sort({ dueDate: 1 }).lean(),
      Attempt.find({ userId: userObjectId })
        .select("verdict createdAt")
        .sort({ createdAt: -1 })
        .limit(120)
        .lean(),
    ]);

    if (!userDoc) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const payload = buildDashboardPayload(
      userDoc,
      problemsInQueue,
      new Date(),
      recentAttempts
    );
    return NextResponse.json(payload, { status: 200 });
  } catch (error) {
    console.error("Error building dashboard summary:", error);
    return NextResponse.json(
      { error: "Failed to load dashboard data" },
      { status: 500 }
    );
  }
}
