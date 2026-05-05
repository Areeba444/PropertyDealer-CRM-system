
const mongoose = require("mongoose");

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

const Lead = mongoose.models.Lead || mongoose.model("Lead", LeadSchema);

const leads = [
    {
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '123-456-7890',
      propertyInterest: 'Apartment',
      budget: 15000000,
      status: 'New',
      notes: 'Looking for a 3BHK apartment.',
    },
    {
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      phone: '234-567-8901',
      propertyInterest: 'House',
      budget: 25000000,
      status: 'Contacted',
      notes: 'Interested in a villa with a garden.',
    },
    {
      name: 'Sam Wilson',
      email: 'sam.wilson@example.com',
      phone: '345-678-9012',
      propertyInterest: 'Plot',
      budget: 8000000,
      status: 'In Progress',
      notes: 'Wants a plot in a gated community.',
    },
    {
      name: 'Alice Johnson',
      email: 'alice.johnson@example.com',
      phone: '456-789-0123',
      propertyInterest: 'Commercial',
      budget: 50000000,
      status: 'Closed',
      notes: 'Looking for office space.',
    },
    {
      name: 'Bob Brown',
      email: 'bob.brown@example.com',
      phone: '567-890-1234',
      propertyInterest: 'Apartment',
      budget: 12000000,
      status: 'Lost',
      notes: 'Found another property.',
    },
  ];

  const seedDB = async () => {
    const { connectDB } = require('../lib/mongodb');
    const User = require('../models/User');
    await connectDB();
    await Lead.deleteMany({});
    
    const users = await User.find({});
    let assignedUser = null;
    if (users.length > 0) {
      assignedUser = users[0]._id;
    }
  
    const leadsWithUser = leads.map(lead => ({...lead, assignedTo: assignedUser}));
  
    await Lead.insertMany(leadsWithUser);
    console.log('Database seeded successfully');
    process.exit(0);
  };
  
  module.exports = { seedDB };
  
