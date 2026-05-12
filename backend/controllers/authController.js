const fs   = require("fs");
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt    = require("jsonwebtoken");
const { loginValidation, registerValidation } = require("../validations/authValidation");

// Helper — calculate age from date of birth
function calcAge(dob) {
  if (!dob) return null;
  const today = new Date();
  const birth = new Date(dob);
  let age = today.getFullYear() - birth.getFullYear();
  const m = today.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birth.getDate())) age--;
  return age;
}

// Helper — safe user object (no password)
function safeUser(user) {
  return {
    id:          user._id,
    fname:       user.fname,
    lname:       user.lname,
    email:       user.email,
    role:        user.role,
    dob:         user.dob,
    about:       user.about,
    skills:      user.skills,
    avatarColor: user.avatarColor,
    avatarImage: user.avatarImage,
    company:     user.company,
    isApproved:  user.isApproved,
  };
}

// POST /api/auth/register
exports.register = async (req, res) => {
  const { error } = registerValidation.validate(req.body);
  if (error) return res.status(400).json({ message: error.message });

  try {
    const { fname, lname, email, password, role, dob, company } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists)
      return res.status(400).json({ message: "You already have an account." });

    const salt       = await bcrypt.genSalt(10);
    const hashedPass = await bcrypt.hash(password, salt);

    const newUser = new User({ fname, lname, email, password: hashedPass, role, dob: dob || null, company: company || '' });
    await newUser.save();

    res.status(200).json({ message: "User registered successfully ✅." });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

// POST /api/auth/login
exports.login = async (req, res) => {
  const { error } = loginValidation.validate(req.body);
  if (error) return res.status(400).json({ message: error.message });

  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Invalid email or password." });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(400).json({ message: "Invalid email or password." });

    const token = jwt.sign({ _id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });

    res.json({ message: "Login successful", token, user: safeUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

// GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};

// PUT /api/auth/profile
exports.updateProfile = async (req, res) => {
  try {
    const {
      fname, lname, email, currentPassword, newPassword, about, skills, avatarColor, dob,
      company, companyWebsite, companySize, companyIndustry, companyLocation, companyDescription, companyTagline,
    } = req.body;

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found." });

    if (newPassword) {
      if (!currentPassword)
        return res.status(400).json({ message: "Please provide your current password." });
      const match = await bcrypt.compare(currentPassword, user.password);
      if (!match)
        return res.status(400).json({ message: "Current password is incorrect." });
      if (newPassword.length < 6)
        return res.status(400).json({ message: "New password must be at least 6 characters." });
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(newPassword, salt);
    }

    if (email && email !== user.email) {
      const taken = await User.findOne({ email });
      if (taken) return res.status(400).json({ message: "Email already in use." });
      user.email = email;
    }

    if (fname)                     user.fname              = fname;
    if (lname)                     user.lname              = lname;
    if (about !== undefined)       user.about              = about;
    if (dob   !== undefined)       user.dob                = dob || null;
    if (avatarColor)               user.avatarColor        = avatarColor;
    if (company !== undefined)     user.company            = company;
    if (companyWebsite !== undefined)     user.companyWebsite     = companyWebsite;
    if (companySize !== undefined)        user.companySize        = companySize;
    if (companyIndustry !== undefined)    user.companyIndustry    = companyIndustry;
    if (companyLocation !== undefined)    user.companyLocation    = companyLocation;
    if (companyDescription !== undefined) user.companyDescription = companyDescription;
    if (companyTagline !== undefined)     user.companyTagline     = companyTagline;
    if (skills !== undefined) {
      user.skills = Array.isArray(skills)
        ? skills
        : skills.split(",").map(s => s.trim()).filter(Boolean);
    }

    await user.save();

    res.json({ message: "Profile updated successfully.", user: safeUser(user) });
  } catch (err) {
    res.status(500).json({ message: "Server error." });
  }
};
