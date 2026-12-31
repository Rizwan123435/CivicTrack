const upload = require("../middleware/upload");
const express = require("express");
const Complaint = require("../models/Complaint");
const { protect, adminOnly } = require("../middleware/authMiddleware");

const router = express.Router();

// Submit a complaint
router.post("/", protect, upload.single("image"), async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      location,
      latitude,
      longitude,
    } = req.body;

    if (!title || !description || !category || !location) {
      return res.status(400).json({
        message: "Please provide all required complaint details",
      });
    }

    const complaint = await Complaint.create({
  title,
  description,
  category,
  location,
  latitude,
  longitude,
  image: req.file ? `/uploads/${req.file.filename}` : "",
  citizen: req.user.id,
});

    res.status(201).json({
      message: "Complaint submitted successfully",
      complaint,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to submit complaint" });
  }
});

// Get citizen's complaints
router.get("/my", protect, async (req, res) => {
  try {
    const complaints = await Complaint.find({
      citizen: req.user.id,
    }).sort({ createdAt: -1 });

    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch complaints" });
  }
});

// Admin: Get all complaints
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const complaints = await Complaint.find()
      .populate("citizen", "name email")
      .sort({ createdAt: -1 });

    res.json(complaints);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch complaints" });
  }
});

// Admin: Update complaint
router.patch("/:id", protect, adminOnly, async (req, res) => {
  try {
    const { status, priority, department } = req.body;

    const complaint = await Complaint.findByIdAndUpdate(
      req.params.id,
      { status, priority, department },
      { new: true, runValidators: true }
    );

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.json({
      message: "Complaint updated successfully",
      complaint,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update complaint" });
  }
});

// Admin: Delete complaint
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const complaint = await Complaint.findByIdAndDelete(req.params.id);

    if (!complaint) {
      return res.status(404).json({ message: "Complaint not found" });
    }

    res.json({ message: "Complaint deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete complaint" });
  }
});

module.exports = router;