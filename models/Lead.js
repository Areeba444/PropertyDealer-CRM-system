import mongoose from "mongoose";

const LeadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    propertyInterest: {
      type: String,
      enum: ["Apartment", "House", "Plot", "Commercial"],
    },
    budget: { type: Number, required: true },
    status: {
      type: String,
      enum: ["New", "Contacted", "In Progress", "Closed", "Lost"],
      default: "New",
    },
    notes: { type: String },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    score: { type: String, enum: ["High", "Medium", "Low"] },
    followUpDate: { type: Date, default: null },
    lastActivityAt: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: "createdAt", updatedAt: false } }
);

// Auto-score before every save
LeadSchema.pre("save", function (next) {
  if (this.budget > 20000000) this.score = "High";
  else if (this.budget >= 10000000) this.score = "Medium";
  else this.score = "Low";
  next();
});

export default mongoose.models.Lead || mongoose.model("Lead", LeadSchema);