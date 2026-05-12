const User        = require("../models/User");
const Job         = require("../models/Job");
const CV          = require("../models/CV");
const Application = require("../models/Application");

// GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const [candidates, recruiters, jobs, applications, pendingRecruiters,
           pendingApps, reviewedApps, acceptedApps, rejectedApps] = await Promise.all([
      User.countDocuments({ role: "candidate" }),
      User.countDocuments({ role: "recruiter" }),
      Job.countDocuments(),
      Application.countDocuments(),
      User.countDocuments({ role: "recruiter", isApproved: false }),
      Application.countDocuments({ status: "pending" }),
      Application.countDocuments({ status: "reviewed" }),
      Application.countDocuments({ status: "accepted" }),
      Application.countDocuments({ status: "rejected" }),
    ]);
    res.json({ candidates, recruiters, jobs, applications, pendingRecruiters,
               pendingApps, reviewedApps, acceptedApps, rejectedApps });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/users
exports.getUsers = async (req, res) => {
  try {
    const { role, search } = req.query;
    const filter = {};
    if (role && role !== "all") filter.role = role;
    if (search) filter.$or = [
      { fname: new RegExp(search, "i") },
      { lname:  new RegExp(search, "i") },
      { email:  new RegExp(search, "i") },
    ];
    const users = await User.find(filter).select("-password").sort({ createdAt: -1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/users/:id/approve  — approve recruiter
exports.approveRecruiter = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isApproved: true },
      { new: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ message: "Recruiter approved.", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/users/:id/reject
exports.rejectRecruiter = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isApproved: false },
      { new: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ message: "Recruiter rejected.", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/users/:id  — generic update (e.g. block/unblock)
exports.updateUser = async (req, res) => {
  try {
    const allowed = ["blocked", "isApproved", "role"];
    const update  = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) update[f] = req.body[f]; });
    const user = await User.findByIdAndUpdate(req.params.id, update, { new: true }).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ message: "User updated.", user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User deleted." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/recent  — recent activity
exports.getRecent = async (req, res) => {
  try {
    const [recentUsers, recentJobs, recentApps] = await Promise.all([
      User.find().select("fname lname email role createdAt isApproved").sort({ createdAt: -1 }).limit(5),
      Job.find().populate("createdBy","fname lname").sort({ createdAt: -1 }).limit(5),
      Application.find().populate("candidate","fname lname").populate("job","title").sort({ createdAt: -1 }).limit(5),
    ]);
    res.json({ recentUsers, recentJobs, recentApps });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
