import { verifyToken } from "./jwt";
import { NextResponse } from "next/server";

export async function getUser(request) {
  const token = request.cookies.get("token")?.value;
  if (!token) return null;
  return await verifyToken(token);
}

export async function requireAuth(request) {
  const user = await getUser(request);
  if (!user) {
    return { error: NextResponse.json({ message: "Unauthorized" }, { status: 401 }) };
  }
  return { user };
}