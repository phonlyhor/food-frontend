import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaPhone, FaMapMarkerAlt, FaCalendarAlt, FaLock, FaCamera, FaArrowLeft, FaCheckCircle, FaExclamationCircle } from "react-icons/fa";
import Api from "../../services/Api";
import "./Settings.css";

const apiBase = Api.defaults.baseURL || "";
const backendBase = apiBase.replace(/\/api\/?$/, "");

const resolveProfilePicture = (path) => {
  if (!path) return null;

  if (
    path.startsWith("http://") ||
    path.startsWith("https://") ||
    path.startsWith("blob:") ||
    path.startsWith("data:")
  ) {
    return path;
  }

  const normalized = path.replace(/^\/+/, "");
  const relative = normalized.startsWith("storage/")
    ? normalized
    : `storage/${normalized}`;

  return `${backendBase}/${relative}`;
};

const Settings = () => {
  const navigate = useNavigate();

  // Profile fields state
  const [name, setName] = useState("");
  const [gender, setGender] = useState("male");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [address, setAddress] = useState("");
  
  // Profile picture file and preview states
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  // Change password fields state
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // UI state feedback
  const [loading, setLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  
  const [profileSuccess, setProfileSuccess] = useState(null);
  const [profileError, setProfileError] = useState(null);
  const [passwordSuccess, setPasswordSuccess] = useState(null);
  const [passwordError, setPasswordError] = useState(null);

  useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await Api.get("/user");
      const data = res.data?.data || res.data;
      if (data) {
        setName(data.name || "");
        setGender(data.gender || "male");
        setDateOfBirth(data.date_of_birth || "");
        setPhoneNumber(data.phone_number || "");
        setAddress(data.address || "");
        if (data.profile_picture) {
          setAvatarPreview(resolveProfilePicture(data.profile_picture));
        }
      }
    } catch (err) {
      console.error("Failed to load user info in settings", err);
      if (err.response?.status === 401) {
        navigate("/customer/login");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileSuccess(null);
    setProfileError(null);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("gender", gender);
      formData.append("date_of_birth", dateOfBirth || "");
      formData.append("phone_number", phoneNumber || "");
      formData.append("address", address || "");
      if (selectedFile) {
        formData.append("profile_picture", selectedFile);
      }

      const res = await Api.post("/user/profile", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (res.data?.success) {
        setProfileSuccess(res.data.message || "Profile updated successfully!");
        // Update user storage
        const updatedUser = res.data.user;
        if (updatedUser) {
          localStorage.setItem("user", JSON.stringify(updatedUser));
          window.dispatchEvent(new Event("auth-changed"));
        }
      }
    } catch (err) {
      console.error("Profile Save Error:", err);
      setProfileError(
        err.response?.data?.message || 
        (err.response?.data?.errors ? Object.values(err.response.data.errors)[0][0] : "Failed to update profile.")
      );
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordSaving(true);
    setPasswordSuccess(null);
    setPasswordError(null);

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      setPasswordSaving(false);
      return;
    }

    try {
      const res = await Api.put("/user/password", {
        old_password: oldPassword,
        new_password: newPassword,
        new_password_confirmation: confirmPassword,
      });

      if (res.data?.success) {
        setPasswordSuccess(res.data.message || "Password changed successfully!");
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (err) {
      console.error("Password Save Error:", err);
      setPasswordError(
        err.response?.data?.message || 
        (err.response?.data?.errors ? Object.values(err.response.data.errors)[0][0] : "Failed to change password.")
      );
    } finally {
      setPasswordSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="settings-loading-container">
        <div className="settings-spinner"></div>
        <p>Loading account details...</p>
      </div>
    );
  }

  const getInitials = (val) => {
    if (!val) return "U";
    return val.split(" ").map(p => p[0]).slice(0,2).join("").toUpperCase();
  };

  return (
    <div className="customer-settings-page">
      <div className="settings-header">
        <button className="back-btn" onClick={() => navigate("/customer/profile")}>
          <FaArrowLeft /> Profile
        </button>
        <h2>Account Settings</h2>
      </div>

      <div className="settings-sections-wrapper">
        {/* Section 1: Edit Profile Details */}
        <div className="settings-card">
          <h3>Personal Profile Info</h3>
          
          {profileSuccess && (
            <div className="settings-alert-success">
              <FaCheckCircle /> {profileSuccess}
            </div>
          )}
          {profileError && (
            <div className="settings-alert-error">
              <FaExclamationCircle /> {profileError}
            </div>
          )}

          <form onSubmit={handleProfileSubmit} className="settings-form">
            <div className="settings-avatar-edit-box">
              <div className="settings-avatar-circle">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="User Avatar" className="settings-avatar-img" />
                ) : (
                  <div className="settings-avatar-fallback-initials">
                    {getInitials(name)}
                  </div>
                )}
                <label htmlFor="avatar-file-input" className="avatar-upload-overlay">
                  <FaCamera />
                  <input
                    type="file"
                    id="avatar-file-input"
                    accept="image/*"
                    onChange={handleFileChange}
                    style={{ display: "none" }}
                  />
                </label>
              </div>
              <p className="avatar-edit-tip">Click the camera to upload a new profile image</p>
            </div>

            <div className="form-group-row">
              <div className="form-input-box">
                <label><FaUser /> Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                />
              </div>

              <div className="form-input-box">
                <label>Gender</label>
                <select value={gender} onChange={(e) => setGender(e.target.value)}>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="form-group-row">
              <div className="form-input-box">
                <label><FaCalendarAlt /> Date of Birth</label>
                <input
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                />
              </div>

              <div className="form-input-box">
                <label><FaPhone /> Phone Number</label>
                <input
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="+855 12 345 678"
                />
              </div>
            </div>

            <div className="form-input-box full-width">
              <label><FaMapMarkerAlt /> Delivery Address</label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="123 Street, Phnom Penh, Cambodia"
                rows="3"
              />
            </div>

            <button type="submit" className="btn-save-settings" disabled={profileSaving}>
              {profileSaving ? "Saving details..." : "Save Profile Details"}
            </button>
          </form>
        </div>

        {/* Section 2: Change Password */}
        <div className="settings-card">
          <h3>Security & Password</h3>

          {passwordSuccess && (
            <div className="settings-alert-success">
              <FaCheckCircle /> {passwordSuccess}
            </div>
          )}
          {passwordError && (
            <div className="settings-alert-error">
              <FaExclamationCircle /> {passwordError}
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="settings-form">
            <div className="form-input-box full-width">
              <label><FaLock /> Current Password</label>
              <input
                type="password"
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Enter current password"
              />
            </div>

            <div className="form-group-row">
              <div className="form-input-box">
                <label><FaLock /> New Password</label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Min. 8 characters"
                />
              </div>

              <div className="form-input-box">
                <label><FaLock /> Confirm New Password</label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                />
              </div>
            </div>

            <button type="submit" className="btn-save-settings" disabled={passwordSaving}>
              {passwordSaving ? "Updating password..." : "Change Account Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Settings;
