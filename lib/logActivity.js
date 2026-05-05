import { connectDB } from "./mongodb";
import Activity from "@/models/Activity";

export async function logActivity(leadId, action, performedBy, details) {
  await connectDB();
  await Activity.create({ leadId, action, performedBy, details });
}