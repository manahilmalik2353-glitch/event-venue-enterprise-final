import { useEffect, useState } from "react";
import { User, Mail, Phone, Lock } from "lucide-react";
import { PageHeader } from "../components/Layout";
import {
  getMyProfile,
  updateMyProfile,
  changeMyPassword,
} from "../services/profileApi";

export default function MyProfile() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    role: "",
  });

  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [profileMsg, setProfileMsg] = useState({
    type: "",
    text: "",
  });

  const [passwordMsg, setPasswordMsg] = useState({
    type: "",
    text: "",
  });

  // Load logged-in user's profile
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const data = await getMyProfile();
        setProfile(data.user);
      } catch (error) {
        setProfileMsg({
          type: "error",
          text: error.response?.data?.message || "Could not load profile.",
        });
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const onProfile = (e) => {
    setProfile((p) => ({
      ...p,
      [e.target.name]: e.target.value,
    }));
  };

  const onPassword = (e) => {
    setPasswords((p) => ({
      ...p,
      [e.target.name]: e.target.value,
    }));
  };

  // Save personal information
  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setProfileMsg({ type: "", text: "" });

    try {
      const data = await updateMyProfile({
        name: profile.name,
        email: profile.email,
        phone: profile.phone,
      });

      setProfile((p) => ({
        ...p,
        ...data.user,
      }));

      setProfileMsg({
        type: "success",
        text: data.message || "Profile updated successfully.",
      });
    } catch (error) {
      setProfileMsg({
        type: "error",
        text: error.response?.data?.message || "Could not update profile.",
      });
    } finally {
      setSaving(false);
    }
  };

  // Change password
  const changePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg({ type: "", text: "" });

    if (passwords.next.length < 8) {
      setPasswordMsg({
        type: "error",
        text: "Use at least 8 characters for the new password.",
      });
      return;
    }

    if (passwords.next !== passwords.confirm) {
      setPasswordMsg({
        type: "error",
        text: "The new passwords do not match.",
      });
      return;
    }

    setChangingPassword(true);

    try {
      const data = await changeMyPassword({
        current: passwords.current,
        next: passwords.next,
      });

      setPasswordMsg({
        type: "success",
        text: data.message || "Password changed successfully.",
      });

      setPasswords({
        current: "",
        next: "",
        confirm: "",
      });
    } catch (error) {
      setPasswordMsg({
        type: "error",
        text: error.response?.data?.message || "Could not change password.",
      });
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return (
      <>
        <PageHeader
          title="My Profile"
          subtitle="Manage your account information"
        />
        <div className="card">Loading profile...</div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="My Profile"
        subtitle="Manage your account information"
      />

      <div className="profile-grid">
        <div className="card profile-card">
          <div className="avatar lg">
            {profile.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <h3>{profile.name}</h3>
          <p>{profile.email}</p>

          <span
            className="badge badge-confirmed"
            style={{ marginTop: 12, display: "inline-block" }}
          >
            {profile.role?.replaceAll("_", " ")}
          </span>
        </div>

        <div className="stack">
          <div className="card">
            <h3 className="section-title">Personal information</h3>

            {profileMsg.text && (
              <div
                className={
                  profileMsg.type === "error" ? "error-msg" : "success-msg"
                }
                role="status"
              >
                {profileMsg.text}
              </div>
            )}

            <form onSubmit={saveProfile}>
              <div className="form-grid">
                <div className="input-group">
                  <label htmlFor="name">Full name</label>
                  <div className="input-wrap">
                    <User className="icon" size={18} />
                    <input
                      id="name"
                      name="name"
                      value={profile.name}
                      onChange={onProfile}
                      required
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label htmlFor="email">Email address</label>
                  <div className="input-wrap">
                    <Mail className="icon" size={18} />
                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={profile.email}
                      onChange={onProfile}
                      required
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label htmlFor="phone">Phone number</label>
                  <div className="input-wrap">
                    <Phone className="icon" size={18} />
                    <input
                      id="phone"
                      type="tel"
                      name="phone"
                      value={profile.phone || ""}
                      onChange={onProfile}
                      required
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </form>
          </div>

          <div className="card">
            <h3 className="section-title">Change password</h3>

            {passwordMsg.text && (
              <div
                className={
                  passwordMsg.type === "error" ? "error-msg" : "success-msg"
                }
                role="alert"
              >
                {passwordMsg.text}
              </div>
            )}

            <form onSubmit={changePassword}>
              <div className="form-grid">
                {[
                  ["current", "Current password"],
                  ["next", "New password"],
                  ["confirm", "Confirm new password"],
                ].map(([name, label]) => (
                  <div className="input-group" key={name}>
                    <label htmlFor={`pw-${name}`}>{label}</label>

                    <div className="input-wrap">
                      <Lock className="icon" size={18} />
                      <input
                        id={`pw-${name}`}
                        type="password"
                        name={name}
                        value={passwords[name]}
                        onChange={onPassword}
                        autoComplete={
                          name === "current"
                            ? "current-password"
                            : "new-password"
                        }
                        required
                      />
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={changingPassword}
              >
                {changingPassword ? "Updating..." : "Update password"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
