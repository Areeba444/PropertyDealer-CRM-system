import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Lead from "@/models/Lead";
import { getUser } from "@/lib/authMiddleware";
import { logActivity } from "@/lib/logActivity";
import { sendLeadCreatedEmail } from "@/lib/email";
import { validateBody, LeadSchema } from '@/lib/validate';

export async function GET(req) {
  const user = await getUser(req);
  if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  await connectDB();
  let leads;
  if (user.role === "admin") {
    leads = await Lead.find({}).populate("assignedTo", "name email").sort({ createdAt: -1 });
  } else {
    leads = await Lead.find({ assignedTo: user.id }).populate("assignedTo", "name email").sort({ createdAt: -1 });
  }
  return NextResponse.json({ leads });
}

export async function POST(req) {
  const user = await getUser(req);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  
  // Validate using Zod
  const validation = validateBody(LeadSchema)(body);
  if (!validation.valid) {
    return NextResponse.json({ errors: validation.errors }, { status: 400 });
  }

  const { name, email, phone, propertyInterest, budget, notes, followUpDate } = validation.data;

  await connectDB();
  const lead = new Lead({ name, email, phone, propertyInterest, budget, notes, followUpDate });
  await lead.save();

  await logActivity(lead._id, "Lead Created", user.name,
    `New lead for ${name} | Budget: ${budget} | Score: ${lead.score}`);

  try { 
    await sendLeadCreatedEmail(lead); 
  } catch (e) { 
    console.error("Email sending error:", e.message); 
    // Don't block lead creation if email fails
  }

  return NextResponse.json({ message: "Lead created", lead }, { status: 201 });
}