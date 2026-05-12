const express      = require("express");
const router       = express.Router();
const { register, login, getMe, updateProfile, uploadAvatar } = require("../controllers/authController");
const { auth }     = require("../middlewares/auth");
const uploadAvatarMiddleware = require("../middlewares/uploadAvatar");

router.post("/register", register);
router.post("/login",    login);
router.get("/me",        auth, getMe);
router.put("/profile",   auth, updateProfile);
router.post("/avatar",   auth, uploadAvatarMiddleware.single("avatar"), uploadAvatar);

// Public route to serve avatar images (with token in query)
router.get("/avatar-file/:filename", auth, (req, res) => {
  const path = require("path");
  const fs   = require("fs");
  const filePath = path.join(__dirname, "../uploads/avatars", req.params.filename);
  if (!fs.existsSync(filePath)) return res.status(404).json({ message: "Not found." });
  res.sendFile(filePath);
});

module.exports = router;
