import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Lead from "@/models/Lead";
import { getUser } from "@/lib/authMiddleware";
import { logActivity } from "@/lib/logActivity";

export async function GET(req, { params }) {
  const user = await getUser(req);
  if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const lead = await Lead.findById(params.id).populate("assignedTo", "name email");

  if (!lead) return NextResponse.json({ message: "Lead not found" }, { status: 404 });

  if (user.role === "agent" && String(lead.assignedTo?._id) !== String(user.id))
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });

  return NextResponse.json({ lead });
}

export async function PUT(req, { params }) {
  const user = await getUser(req);
  if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const lead = await Lead.findById(params.id);
  if (!lead) return NextResponse.json({ message: "Lead not found" }, { status: 404 });

  const body = await req.json();
  const changes = [];

  if (user.role === "agent") {
    if (String(lead.assignedTo) !== String(user.id))
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });

    if (body.status && body.status !== lead.status) {
      changes.push(`Status: ${lead.status} → ${body.status}`);
      lead.status = body.status;
    }
    if (body.notes !== undefined) {
      changes.push("Notes updated");
      lead.notes = body.notes;
    }
    if (body.followUpDate !== undefined) {
      changes.push(`Follow-up date set to ${body.followUpDate}`);
      lead.followUpDate = body.followUpDate;
    }
  } else {
    // admin
    const fields = ["name", "email", "phone", "propertyInterest", "budget", "status", "notes", "followUpDate"];
    fields.forEach((f) => {
      if (body[f] !== undefined && body[f] !== lead[f]) {
        changes.push(`${f}: ${lead[f]} → ${body[f]}`);
        lead[f] = body[f];
      }
    });
  }

  lead.lastActivityAt = new Date();
  await lead.save();

  if (changes.length > 0) {
    await logActivity(
      lead._id,
      "Lead Updated",
      user.name,
      changes.join(" | ")
    );
  }

  return NextResponse.json({ message: "Lead updated", lead });
}

export async function DELETE(req, { params }) {
  const user = await getUser(req);
  if (!user || user.role !== "admin")
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();
  const lead = await Lead.findByIdAndDelete(params.id);
  if (!lead) return NextResponse.json({ message: "Lead not found" }, { status: 404 });

  await logActivity(lead._id, "Lead Deleted", user.name, `Lead "${lead.name}" was deleted`);

  return NextResponse.json({ message: "Lead deleted" });
}