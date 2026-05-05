import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/authMiddleware";

export async function GET(req) {
  const { user, error } = requireAuth(req);
  if (error) return error;
  return NextResponse.json({ user });
}