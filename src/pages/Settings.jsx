import { useState, useRef } from "react";
import { Camera, Save, Lock, Bell, DollarSign, CreditCard } from "lucide-react";
import { Avatar, Input, Select, CURRENCIES } from "../components/UI";
import { profileApi } from "../api";
import { useAuth } from "../context/AuthContext";

export default function Settings() {
  const { user, updateUser, refreshUser } = useAuth();
  const fileRef = useRef();

  const [profile, setProfile] = useState({
    name: user?.name || "",
    currency: user?.currency || "INR",
    upiId: user?.upiId || "",
    notificationsEnabled: user?.notificationsEnabled ?? true,
    avatar: user?.avatar || "",
  });

  const [passwords, setPasswords] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [pwSuccess, setPwSuccess] = useState("");
  const [pwError, setPwError] = useState("");

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return setErrorMsg("Image must be under 2MB");
    const reader = new FileReader();
    reader.onload = (ev) => setProfile((p) => ({ ...p, avatar: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const saveProfile = async () => {
    setSaving(true);
    setSuccessMsg("");
    setErrorMsg("");
    try {
      const res = await profileApi.update(profile);
      updateUser(res.data);
      setSuccessMsg("Profile updated successfully!");
    } catch (err) {
      setErrorMsg(err.response?.data?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async () => {
    setPwSuccess("");
    setPwError("");
    if (passwords.newPassword !== passwords.confirm) return setPwError("Passwords don't match");
    if (passwords.newPassword.length < 6) return setPwError("Password must be at least 6 characters");
    setSavingPw(true);
    try {
      await profileApi.changePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      setPwSuccess("Password changed successfully!");
      setPasswords({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) {
      setPwError(err.response?.data?.message || "Failed to change password");
    } finally {
      setSavingPw(false);
    }
  };

  const Section = ({ icon, title, children }) => (
    <div style={{ background: "#0f1829", border: "1px solid #1a2540", borderRadius: 16, padding: 24, marginBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 20, paddingBottom: 16, borderBottom: "1px solid #1a2540" }}>
        <div style={{ color: "#10b981" }}>{icon}</div>
        <div style={{ fontWeight: 600, fontSize: 15, color: "#e2e8f0" }}>{title}</div>
      </div>
      {children}
    </div>
  );

  return (
    <div style={{ maxWidth: 600 }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: "#e2e8f0" }}>Settings</h1>
        <p style={{ color: "#475569", fontSize: 14, marginTop: 4 }}>Manage your profile and preferences</p>
      </div>

      {/* Profile */}
      <Section icon={<Camera size={18} />} title="Profile">
        {/* Avatar upload */}
        <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 24 }}>
          <div style={{ position: "relative" }}>
            <Avatar user={{ ...user, avatar: profile.avatar }} size={72} />
            <button onClick={() => fileRef.current.click()}
              style={{ position: "absolute", bottom: 0, right: 0, background: "#10b981", border: "2px solid #0f1829", borderRadius: "50%", width: 24, height: 24, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Camera size={12} color="#fff" />
            </button>
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 500, color: "#e2e8f0" }}>Profile Photo</div>
            <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>Click the camera icon to upload (max 2MB)</div>
            {profile.avatar && (
              <button onClick={() => setProfile((p) => ({ ...p, avatar: "" }))}
                style={{ background: "none", border: "none", color: "#ef4444", fontSize: 12, cursor: "pointer", padding: 0, marginTop: 4 }}>
                Remove photo
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={handleAvatarChange} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Input label="Full Name" value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} />
          <div>
            <label style={{ fontSize: 12, color: "#94a3b8", display: "block", marginBottom: 6 }}>Email</label>
            <input value={user?.email} disabled
              style={{ background: "#080d1a", border: "1px solid #1e2d4a", color: "#475569", padding: "10px 14px", borderRadius: 10, fontSize: 14, fontFamily: "'DM Sans',sans-serif", width: "100%", boxSizing: "border-box", cursor: "not-allowed" }} />
          </div>
        </div>

        {successMsg && <div style={{ background: "#10b98122", border: "1px solid #10b98133", color: "#10b981", padding: "10px 14px", borderRadius: 10, fontSize: 13, marginTop: 14 }}>{successMsg}</div>}
        {errorMsg && <div style={{ background: "#ef444422", border: "1px solid #ef444444", color: "#ef4444", padding: "10px 14px", borderRadius: 10, fontSize: 13, marginTop: 14 }}>{errorMsg}</div>}
      </Section>

      {/* Preferences */}
      <Section icon={<DollarSign size={18} />} title="Currency & Payment">
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Select label="Default Currency" value={profile.currency} onChange={(e) => setProfile((p) => ({ ...p, currency: e.target.value }))}>
            {CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>{c.symbol} {c.name} ({c.code})</option>
            ))}
          </Select>
          <Input label="UPI ID (for payment requests)" value={profile.upiId}
            onChange={(e) => setProfile((p) => ({ ...p, upiId: e.target.value }))}
            placeholder="yourname@upi" />
          <div style={{ fontSize: 12, color: "#475569" }}>
            💡 When you add your UPI ID, friends can pay you directly through UPI apps when settling up.
          </div>
        </div>
      </Section>

      {/* Notifications */}
      <Section icon={<Bell size={18} />} title="Notifications">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 0" }}>
          <div>
            <div style={{ fontSize: 14, color: "#e2e8f0", fontWeight: 500 }}>Email Notifications</div>
            <div style={{ fontSize: 12, color: "#475569", marginTop: 4 }}>Get notified when expenses are added to your groups</div>
          </div>
          <div onClick={() => setProfile((p) => ({ ...p, notificationsEnabled: !p.notificationsEnabled }))}
            style={{ width: 44, height: 24, borderRadius: 12, background: profile.notificationsEnabled ? "#10b981" : "#1e2d4a", cursor: "pointer", position: "relative", transition: "background .2s" }}>
            <div style={{ position: "absolute", top: 2, left: profile.notificationsEnabled ? 22 : 2, width: 20, height: 20, borderRadius: "50%", background: "#fff", transition: "left .2s" }} />
          </div>
        </div>
      </Section>

      {/* Save profile button */}
      <button onClick={saveProfile} disabled={saving}
        style={{ width: "100%", background: "linear-gradient(135deg,#10b981,#0891b2)", color: "#fff", border: "none", padding: "13px", borderRadius: 12, fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", opacity: saving ? 0.7 : 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 20 }}>
        <Save size={16} /> {saving ? "Saving..." : "Save Profile"}
      </button>

      {/* Change Password */}
      <Section icon={<Lock size={18} />} title="Change Password">
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <Input label="Current Password" type="password" value={passwords.currentPassword}
            onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))} placeholder="••••••••" />
          <Input label="New Password" type="password" value={passwords.newPassword}
            onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))} placeholder="Min 6 characters" />
          <Input label="Confirm New Password" type="password" value={passwords.confirm}
            onChange={(e) => setPasswords((p) => ({ ...p, confirm: e.target.value }))} placeholder="Repeat new password" />

          {pwSuccess && <div style={{ background: "#10b98122", border: "1px solid #10b98133", color: "#10b981", padding: "10px 14px", borderRadius: 10, fontSize: 13 }}>{pwSuccess}</div>}
          {pwError && <div style={{ background: "#ef444422", border: "1px solid #ef444444", color: "#ef4444", padding: "10px 14px", borderRadius: 10, fontSize: 13 }}>{pwError}</div>}

          <button onClick={changePassword} disabled={savingPw}
            style={{ background: "#1e2d4a", color: "#94a3b8", border: "1px solid #1e2d4a", padding: "11px", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif", opacity: savingPw ? 0.7 : 1 }}>
            {savingPw ? "Changing..." : "Change Password"}
          </button>
        </div>
      </Section>
    </div>
  );
}