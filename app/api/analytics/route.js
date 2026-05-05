import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Lead from "@/models/Lead";
import User from "@/models/User";
import { getUser } from "@/lib/authMiddleware";

export async function GET(req) {
  const user = await getUser(req);
  if (!user || user.role !== "admin")
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  await connectDB();

  const leads = await Lead.find({}).populate("assignedTo", "name");

  const totalLeads = leads.length;

  const byStatus = { New: 0, Contacted: 0, "In Progress": 0, Closed: 0, Lost: 0 };
  const byPriority = { High: 0, Medium: 0, Low: 0 };
  const agentMap = {};

  leads.forEach((l) => {
    if (byStatus[l.status] !== undefined) byStatus[l.status]++;
    if (byPriority[l.score] !== undefined) byPriority[l.score]++;

    if (l.assignedTo) {
      const n = l.assignedTo.name;
      if (!agentMap[n]) agentMap[n] = { total: 0, closed: 0, inProgress: 0 };
      agentMap[n].total++;
      if (l.status === "Closed") agentMap[n].closed++;
      if (l.status === "In Progress") agentMap[n].inProgress++;
    }
  });

  const agentPerformance = Object.entries(agentMap).map(([agentName, d]) => ({
    agentName, ...d,
  }));

  return NextResponse.json({ totalLeads, byStatus, byPriority, agentPerformance });
}