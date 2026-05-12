const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    fname:       { type: String, required: true },
    lname:       { type: String, required: true },
    email:       { type: String, required: true, unique: true },
    password:    { type: String, required: true },
    role:        { type: String, enum: ["candidate", "recruiter", "admin"], default: "candidate" },
    dob:         { type: Date, default: null },
    about:       { type: String, default: "" },
    skills:      { type: [String], default: [] },
    avatarColor: { type: String, default: "#006397" },
    avatarImage: { type: String, default: null },
    // Recruiter-specific
    company:            { type: String, default: "" },
    companyWebsite:     { type: String, default: "" },
    companySize:        { type: String, default: "" },
    companyIndustry:    { type: String, default: "" },
    companyLocation:    { type: String, default: "" },
    companyDescription: { type: String, default: "" },
    companyTagline:     { type: String, default: "" },
    isApproved:         { type: Boolean, default: false },
    blocked:            { type: Boolean, default: false },
    // Candidate-specific
    savedJobs:   [{ type: mongoose.Schema.Types.ObjectId, ref: "Job" }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", UserSchema);
