import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { getUser } from "@/lib/authMiddleware";

export async function GET(req) {
  const user = await getUser(req);
  if (!user || user.role !== "admin")
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const role = searchParams.get("role");

  await connectDB();
  const query = role ? { role } : {};
  const users = await User.find(query).select("name email role");
  return NextResponse.json({ users });
}