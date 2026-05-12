const Job = require("../models/Job");

// POST /api/jobs — recruiters only
exports.createJob = async (req, res) => {
  try {
    const { title, description, requiredSkills } = req.body;
    const job = await Job.create({ title, description, requiredSkills, createdBy: req.user._id });
    res.status(201).json({ message: "Job created", job });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/jobs
// Recruiters → see ONLY their own jobs
// Candidates  → see ALL jobs (with recruiter info)
exports.getJobs = async (req, res) => {
  try {
    const filter = req.user.role === "recruiter" ? { createdBy: req.user._id } : {};

    const jobs = await Job.find(filter)
      .populate("createdBy", "fname lname email avatarColor avatarImage")
      .sort({ createdAt: -1 });

    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/jobs/:id
exports.getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate("createdBy", "fname lname email");
    if (!job) return res.status(404).json({ message: "Job not found" });
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/jobs/:id — recruiter who owns the job only
exports.updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.createdBy.toString() !== req.user._id)
      return res.status(403).json({ message: "Not allowed" });

    const updated = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ message: "Job updated", job: updated });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/jobs/:id
exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: "Job not found" });
    if (job.createdBy.toString() !== req.user._id)
      return res.status(403).json({ message: "Not allowed" });
    await job.deleteOne();
    res.json({ message: "Job deleted" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
