import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { signToken } from "@/lib/jwt";
import { validateBody, RegisterSchema } from '@/lib/validate';

export async function POST(req) {
  try {
    const body = await req.json();

    // Validate using Zod
    const validation = validateBody(RegisterSchema)(body);
    if (!validation.valid) {
      return NextResponse.json({ errors: validation.errors }, { status: 400 });
    }

    const { name, email, password, role } = validation.data;

    await connectDB();

    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json({ message: "Email already in use" }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, role: role || 'agent' });

    const token = await signToken({ id: user._id, role: user.role, name: user.name });

    const response = NextResponse.json(
      { message: "Registered successfully", role: user.role },
      { status: 201 }
    );

    response.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7, // 1 week
      path: "/",
    });

    return response;
  } catch (err) {
    console.error('Register API Error:', err);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}