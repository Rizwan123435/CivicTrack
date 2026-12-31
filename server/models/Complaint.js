const mongoose = require("mongoose");

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      unique: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: [
        "Road Damage",
        "Water Supply",
        "Electricity",
        "Garbage",
        "Drainage",
        "Street Lights",
        "Other",
      ],
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    latitude: Number,
    longitude: Number,
    image: {
      type: String,
      default: "",
    },
    status: {
      type: String,
      enum: ["Pending", "In Progress", "Resolved", "Rejected"],
      default: "Pending",
    },
    priority: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Medium",
    },
    department: {
      type: String,
      default: "Unassigned",
    },
    citizen: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

complaintSchema.pre("save", async function () {
  if (!this.complaintId) {
    this.complaintId = `CT-${Date.now()}`;
  }
});

module.exports = mongoose.model("Complaint", complaintSchema);