import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaGenderless, FaCalendarAlt, FaClipboardList, FaHeart, FaGift, FaUserCog } from "react-icons/fa";
import Api from "../../services/Api";
import "./Profile.css";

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

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await Api.get("/user");
      setUser(res.data?.data || res.data);
    } catch (err) {
      console.error("Failed to load user profile", err);
      // Redirect to login if unauthenticated
      if (err.response?.status === 401) {
        navigate("/customer/login");
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-loading-container">
        <div className="profile-spinner"></div>
        <p>Loading your profile...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-error-container">
        <p>Could not load user profile details. Please log in again.</p>
        <Link to="/customer/login" className="btn-login-redirect">Log In</Link>
      </div>
    );
  }

  // Generate initials for fallback avatar
  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((p) => p[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  return (
    <div className="customer-profile-page">
      {/* Banner */}
      <div className="profile-hero-banner">
        <div className="profile-banner-glow"></div>
        <div className="profile-hero-content">
          <div className="profile-avatar-outer">
            {user.profile_picture ? (
              <img
                src={resolveProfilePicture(user.profile_picture)}
                alt={user.name}
                className="profile-hero-avatar"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            ) : (
              <div className="profile-avatar-fallback">
                {getInitials(user.name)}
              </div>
            )}
          </div>
          <h2>{user.name}</h2>
          <p>{user.email}</p>
          <button className="btn-edit-profile-banner" onClick={() => navigate("/customer/settings")}>
            <FaUserCog /> Edit Settings
          </button>
        </div>
      </div>

      <div className="profile-details-layout">
        {/* Left Side: General Profile Info */}
        <div className="profile-info-section">
          <h3>Personal Details</h3>
          <div className="profile-info-grid">
            <div className="info-card">
              <div className="info-card-icon"><FaUser /></div>
              <div className="info-card-content">
                <span className="info-label">Full Name</span>
                <span className="info-value">{user.name}</span>
              </div>
            </div>

            <div className="info-card">
              <div className="info-card-icon"><FaEnvelope /></div>
              <div className="info-card-content">
                <span className="info-label">Email Address</span>
                <span className="info-value">{user.email}</span>
              </div>
            </div>

            <div className="info-card">
              <div className="info-card-icon"><FaPhone /></div>
              <div className="info-card-content">
                <span className="info-label">Phone Number</span>
                <span className="info-value">{user.phone_number || "Not specified"}</span>
              </div>
            </div>

            <div className="info-card">
              <div className="info-card-icon"><FaGenderless /></div>
              <div className="info-card-content">
                <span className="info-label">Gender</span>
                <span className="info-value-capitalize">{user.gender || "Not specified"}</span>
              </div>
            </div>

            <div className="info-card">
              <div className="info-card-icon"><FaCalendarAlt /></div>
              <div className="info-card-content">
                <span className="info-label">Date of Birth</span>
                <span className="info-value">
                  {user.date_of_birth ? new Date(user.date_of_birth).toLocaleDateString() : "Not specified"}
                </span>
              </div>
            </div>

            <div className="info-card full-width">
              <div className="info-card-icon"><FaMapMarkerAlt /></div>
              <div className="info-card-content">
                <span className="info-label">Delivery Address</span>
                <span className="info-value">{user.address || "No address added yet"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Account Actions Shortcuts */}
        <div className="profile-actions-sidebar">
          <h3>Quick Links</h3>
          <div className="profile-shortcuts-list">
            <Link to="/customer/orders" className="shortcut-card">
              <div className="shortcut-icon orders-bg"><FaClipboardList /></div>
              <div className="shortcut-info">
                <h4>My Orders</h4>
                <p>Check your order history and tracking status</p>
              </div>
            </Link>

            <Link to="/favorite" className="shortcut-card">
              <div className="shortcut-icon favorites-bg"><FaHeart /></div>
              <div className="shortcut-info">
                <h4>My Favorites</h4>
                <p>Browse your favorite saved food items</p>
              </div>
            </Link>

            <Link to="/lucky-draws" className="shortcut-card">
              <div className="shortcut-icon spins-bg"><FaGift /></div>
              <div className="shortcut-info">
                <h4>Lucky Spin</h4>
                <p>Spin the wheel to win exciting food vouchers</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
