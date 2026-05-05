import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Activity from "@/models/Activity";
import { getUser } from "@/lib/authMiddleware";

export async function GET(req, { params }) {
  const user = await getUser(req);
  if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();

  const activities = await Activity.find({ leadId: params.id }).sort({ timestamp: -1 });

  return NextResponse.json({ activities });
}