import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Lead from "@/models/Lead";
import User from "@/models/User";
import { getUser } from "@/lib/authMiddleware";
import { logActivity } from "@/lib/logActivity";
import { sendLeadAssignedEmail } from "@/lib/email";
import { validateBody, AssignSchema } from '@/lib/validate';

export async function PUT(req, { params }) {
  const user = await getUser(req);
  if (!user || user.role !== "admin") {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  
  // Validate using Zod
  const validation = validateBody(AssignSchema)(body);
  if (!validation.valid) {
    return NextResponse.json({ errors: validation.errors }, { status: 400 });
  }

  const { agentId } = validation.data;

  await connectDB();

  const agent = await User.findById(agentId);
  if (!agent || agent.role !== 'agent') {
    return NextResponse.json({ message: "Agent not found" }, { status: 404 });
  }

  const { id } = await params;
  const lead = await Lead.findByIdAndUpdate(
    id,
    { assignedTo: agentId, lastActivityAt: new Date() },
    { new: true }
  ).populate("assignedTo", "name email");

  if (!lead) {
    return NextResponse.json({ message: "Lead not found" }, { status: 404 });
  }

  await logActivity(lead._id, "Lead Assigned", user.name, `Assigned to ${agent.name}`);

  try {
    await sendLeadAssignedEmail(lead, agent.email, agent.name);
  } catch (e) {
    console.error("Email sending error:", e.message);
  }

  return NextResponse.json({ message: "Lead assigned", lead });
}