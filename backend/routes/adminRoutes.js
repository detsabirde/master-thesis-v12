const express = require("express");
const router  = express.Router();
const { auth } = require("../middlewares/auth");
const ctrl    = require("../controllers/adminController");

// Admin-only middleware
const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") return res.status(403).json({ message: "Admin access required." });
  next();
};

router.get("/stats",              auth, adminOnly, ctrl.getStats);
router.get("/users",              auth, adminOnly, ctrl.getUsers);
router.get("/recent",             auth, adminOnly, ctrl.getRecent);
router.put("/users/:id/approve",  auth, adminOnly, ctrl.approveRecruiter);
router.put("/users/:id/reject",   auth, adminOnly, ctrl.rejectRecruiter);
router.put("/users/:id",          auth, adminOnly, ctrl.updateUser);
router.delete("/users/:id",       auth, adminOnly, ctrl.deleteUser);

module.exports = router;
