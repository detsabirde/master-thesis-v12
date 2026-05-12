import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

const AVATAR_COLORS = [
  "#006397", "#10b981", "#ef4444", "#f59e0b",
  "#47d6ff", "#8b5cf6", "#f97316", "#ec4899",
];

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [form, setForm] = useState({
    fname: "", lname: "", email: "", about: "", skills: "",
    currentPassword: "", newPassword: "", confirmNewPassword: "",
    avatarColor: "#006397",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving]   = useState(false);
  const [msg, setMsg]         = useState({ type: "", text: "" });

  useEffect(() => {
    api.get("/auth/me").then((r) => {
      const u = r.data;
      setForm((f) => ({
        ...f,
        fname: u.fname || "", lname: u.lname || "",
        email: u.email || "", about: u.about || "",
        skills: (u.skills || []).join(", "),
        avatarColor: u.avatarColor || "#006397",
      }));
    }).finally(() => setLoading(false));
  }, []);

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const saveProfile = async (e) => {
    e.preventDefault();
    setMsg({ type: "", text: "" });
    if (form.newPassword && form.newPassword !== form.confirmNewPassword)
      return setMsg({ type: "error", text: "New passwords do not match." });
    setSaving(true);
    try {
      const payload = {
        fname: form.fname, lname: form.lname, email: form.email,
        about: form.about, skills: form.skills, avatarColor: form.avatarColor,
      };
      if (form.newPassword) {
        payload.currentPassword = form.currentPassword;
        payload.newPassword = form.newPassword;
      }
      const { data } = await api.put("/auth/profile", payload);
      updateUser(data.user);
      setForm((f) => ({ ...f, currentPassword: "", newPassword: "", confirmNewPassword: "" }));
      setMsg({ type: "success", text: "Profile updated successfully!" });
    } catch (err) {
      setMsg({ type: "error", text: err.response?.data?.message || "Update failed." });
    } finally {
      setSaving(false);
    }
  };

  const initials = user ? `${user.fname[0]}${user.lname[0]}`.toUpperCase() : "?";

  if (loading) return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="empty-state">
          <div className="spinner" style={{ width: 28, height: 28 }} />
        </div>
      </main>
    </div>
  );

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Profile & Settings</h1>
          <p>Manage your personal information and account settings</p>
        </div>

        {msg.text && (
          <div className={`alert alert-${msg.type}`} style={{ marginBottom: 24 }}>
            {msg.text}
          </div>
        )}

        <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: 24, alignItems: "start" }}>

          {/* Left — Avatar card */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="card" style={{ textAlign: "center", padding: "32px 24px" }}>

              {/* Avatar initials */}
              <div style={{
                width: 84, height: 84, borderRadius: "var(--radius-sm)",
                background: form.avatarColor,
                display: "grid", placeItems: "center",
                fontSize: 28, fontWeight: 800,
                fontFamily: "var(--font-headline)", color: "white",
                margin: "0 auto 16px",
              }}>
                {initials}
              </div>

              <div style={{ fontFamily: "var(--font-headline)", fontWeight: 800, fontSize: 17, color: "var(--primary)", marginBottom: 2 }}>
                {form.fname} {form.lname}
              </div>
              <div style={{ fontSize: 11, color: "var(--on-surface-variant)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 20 }}>
                {user?.role}
              </div>

              {/* Color picker */}
              <div className="label-upper" style={{ marginBottom: 10 }}>Avatar color</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
                {AVATAR_COLORS.map((c) => (
                  <div key={c} onClick={() => setForm({ ...form, avatarColor: c })} style={{
                    width: 26, height: 26, borderRadius: "50%", background: c, cursor: "pointer",
                    border: form.avatarColor === c ? "2.5px solid var(--primary)" : "2px solid transparent",
                    boxShadow: form.avatarColor === c ? `0 0 0 2px ${c}` : "none",
                    transition: "all 0.15s",
                  }} />
                ))}
              </div>
            </div>

            {/* Preview card */}
            {(form.about || form.skills) && (
              <div className="card">
                {form.about && (
                  <>
                    <div className="label-upper" style={{ marginBottom: 8 }}>About</div>
                    <p style={{ fontSize: 13, color: "var(--on-surface-variant)", lineHeight: 1.7, marginBottom: form.skills ? 16 : 0 }}>
                      {form.about}
                    </p>
                  </>
                )}
                {form.skills && (
                  <>
                    <div className="label-upper" style={{ marginBottom: 8 }}>Skills</div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                      {form.skills.split(",").map((s) => s.trim()).filter(Boolean).map((s) => (
                        <span key={s} className="skill-tag">{s}</span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Right — Form */}
          <form onSubmit={saveProfile}>
            <div className="card" style={{ marginBottom: 16 }}>
              <div style={{ fontFamily: "var(--font-headline)", fontWeight: 700, fontSize: 15, color: "var(--primary)", marginBottom: 20 }}>
                Personal Information
              </div>
              <div className="form-stack">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">First name</label>
                    <input className="form-input" name="fname" value={form.fname} onChange={handle} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Last name</label>
                    <input className="form-input" name="lname" value={form.lname} onChange={handle} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Email address</label>
                  <input className="form-input" type="email" name="email" value={form.email} onChange={handle} required />
                </div>

                <div className="form-group">
                  <label className="form-label">Date of birth</label>
                  <input className="form-input" type="date" name="dob"
                    max={new Date().toISOString().split('T')[0]}
                    value={form.dob} onChange={handle} />
                  <span style={{ fontSize:11, color:'var(--on-surface-variant)', marginTop:3 }}>
                    Recruiters can view candidate age and birthday
                  </span>
                </div>
                <div className="form-group">
                  <label className="form-label">About me</label>
                  <textarea className="form-textarea" name="about" placeholder="Write a short bio…" value={form.about} onChange={handle} style={{ minHeight: 90 }} />
                </div>
                {user?.role === "candidate" && (
                  <div className="form-group">
                    <label className="form-label">Skills</label>
                    <input className="form-input" name="skills" placeholder="Python, React, MongoDB  (comma-separated)" value={form.skills} onChange={handle} />
                  </div>
                )}
              </div>
            </div>

            <div className="card" style={{ marginBottom: 20 }}>
              <div style={{ fontFamily: "var(--font-headline)", fontWeight: 700, fontSize: 15, color: "var(--primary)", marginBottom: 6 }}>
                Change Password
              </div>
              <div style={{ fontSize: 13, color: "var(--on-surface-variant)", marginBottom: 20 }}>
                Leave blank to keep current password
              </div>
              <div className="form-stack">
                <div className="form-group">
                  <label className="form-label">Current password</label>
                  <input className="form-input" type="password" name="currentPassword" placeholder="Your current password" value={form.currentPassword} onChange={handle} />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">New password</label>
                    <input className="form-input" type="password" name="newPassword" placeholder="Min. 6 characters" value={form.newPassword} onChange={handle} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Confirm new password</label>
                    <input className="form-input" type="password" name="confirmNewPassword" placeholder="Repeat new password" value={form.confirmNewPassword} onChange={handle}
                      style={form.confirmNewPassword ? {
                        borderColor: form.confirmNewPassword === form.newPassword ? "var(--success)" : "var(--error)"
                      } : {}} />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-12" style={{ justifyContent: "flex-end" }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? <><span className="spinner" /> Saving…</> : "✓ Save Changes"}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
