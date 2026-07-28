import { memo, useEffect, useRef, useState, useCallback } from "react";
import { Outlet, NavLink, useNavigate, useLocation } from "react-router-dom";
import {
  FaSearch,
  FaHome,
  FaHeart,
  FaShoppingCart,
  FaTags,
  FaUser,
  FaInfoCircle,
  FaTimes,
  FaExternalLinkAlt,
  FaFileAlt,
  FaGift,
  FaUserCircle,
  FaChevronDown,
  FaClipboardList,
  FaSignOutAlt,
  FaCog,
  FaBars,
} from "react-icons/fa";

import Api from "../../services/Api";
import Footer from "../../pages/Footer/Footer";
import { getCartCount } from "../../utils/cart";
import "./CustomerLayout.css";

const apiBase = Api.defaults.baseURL || "";
const backendBase = apiBase.replace(/\/api\/?$/, "");

// Resolves a profile_picture value that may be a full URL, a blob/data URL,
// or (most commonly) a relative storage path like "profile_pictures/x.jpg".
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

const CustomerLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const userMenuRef = useRef(null);

  const [event, setEvent] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const [spinCount, setSpinCount] = useState(0);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const fetchFavoriteCount = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setFavoriteCount(0);
      return;
    }
    try {
      const res = await Api.get("/favorites");
      const list = Array.isArray(res.data) ? res.data : res.data.data || [];
      setFavoriteCount(list.length);
    } catch (err) {
      setFavoriteCount(0);
    }
  }, []);

  const refreshCartCount = useCallback(() => {
    setCartCount(getCartCount());
  }, []);

  const fetchSpinCount = useCallback(async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setSpinCount(0);
        return;
      }
      const res = await Api.get("/spin/status");
      setSpinCount(res.data?.spins_left ?? 0);
    } catch (err) {
      console.error("Failed to load spin count in header", err);
      setSpinCount(0);
    }
  }, []);

  const fetchUserProfile = useCallback(async () => {
    try {
      const res = await Api.get("/user"); // or /me, /profile — adjust to your backend
      setUser(res.data?.data || res.data);
    } catch (err) {
      console.error("Failed to fetch user profile", err);
      if (err.response?.status === 401) {
        handleLogout();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = async () => {
    try {
      await Api.post("/logout");
    } catch (err) {
      console.error("Logout request failed", err);
    } finally {
      localStorage.removeItem("token");
      setIsLoggedIn(false);
      setUser(null);
      setShowUserMenu(false);
      window.dispatchEvent(new Event("auth-changed"));
      navigate("/customer/login");
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setIsLoggedIn(true);
      fetchUserProfile();
      fetchFavoriteCount();
      fetchSpinCount();
    } else {
      setIsLoggedIn(false);
      setUser(null);
      setFavoriteCount(0);
      setSpinCount(0);
    }
  }, [location.pathname, fetchUserProfile, fetchFavoriteCount, fetchSpinCount]);

  useEffect(() => {
    refreshCartCount();
  }, [location.pathname, refreshCartCount]);

  // Close the dropdown and mobile menu whenever the route changes
  useEffect(() => {
    setShowUserMenu(false);
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Close the dropdown when clicking anywhere outside it
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setShowUserMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const syncAuth = () => {
      const token = localStorage.getItem("token");
      setIsLoggedIn(!!token);
      if (token) {
        fetchUserProfile();
        fetchFavoriteCount();
        fetchSpinCount();
      } else {
        setUser(null);
        setFavoriteCount(0);
        setSpinCount(0);
      }
    };

    const handleSpinCountEvent = (e) => {
      if (e.detail !== undefined) {
        setSpinCount(e.detail);
      } else {
        fetchSpinCount();
      }
    };

    window.addEventListener("storage", syncAuth);
    window.addEventListener("auth-changed", syncAuth);
    window.addEventListener("favorites-changed", fetchFavoriteCount);
    window.addEventListener("cart-changed", refreshCartCount);
    window.addEventListener("storage", refreshCartCount);
    window.addEventListener("spin-count-changed", handleSpinCountEvent);

    return () => {
      window.removeEventListener("storage", syncAuth);
      window.removeEventListener("auth-changed", syncAuth);
      window.removeEventListener("favorites-changed", fetchFavoriteCount);
      window.removeEventListener("cart-changed", refreshCartCount);
      window.removeEventListener("storage", refreshCartCount);
      window.removeEventListener("spin-count-changed", handleSpinCountEvent);
    };
  }, [fetchUserProfile, fetchFavoriteCount, fetchSpinCount, refreshCartCount]);

  useEffect(() => {
    const getEvent = async () => {
      try {
        const res = await Api.get("/events");

        if (res.data.success && res.data.data.length > 0) {
          const now = new Date();

          const validEvents = res.data.data.filter((e) => {
            if (!e.is_active) return false;

            const start = e.start_date
              ? new Date(`${e.start_date.split(" ")[0]}T00:00:00`)
              : null;
            const end = e.end_date
              ? new Date(`${e.end_date.split(" ")[0]}T23:59:59`)
              : null;

            if (start && now < start) return false;
            if (end && now > end) return false;
            return true;
          });

          if (validEvents.length > 0) {
            const sorted = [...validEvents].sort(
              (a, b) => (b.priority || 0) - (a.priority || 0),
            );
            setEvent(sorted[0]);
            setShowPopup(true);
          }
        }
      } catch (err) {
        console.error("Error fetching /events:", err);
      }
    };

    getEvent();
  }, []);

  const handleVisit = () => {
    if (event?.button_link) {
      window.open(event.button_link, "_blank", "noopener,noreferrer");
    }
    setShowPopup(false);
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U";

  return (
    <div className="customer-layout">
      {/* Header */}
      <header className="customer-header">
        <div className="logo">
          LiiHorr<span>.</span>
        </div>

        <div className="search-box">
          <FaSearch />
          <input type="text" placeholder="Search food, drinks, desserts..." />
        </div>

        <button 
          className="mobile-menu-toggle" 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <FaTimes /> : <FaBars />}
        </button>

        <nav className={`navbar ${isMobileMenuOpen ? 'open' : ''}`}>
          <NavLink to="/" end onClick={() => setIsMobileMenuOpen(false)}>
            <FaHome />
            <span>Home</span>
          </NavLink>
          <NavLink to="/promotion" onClick={() => setIsMobileMenuOpen(false)}>
            <FaTags />
            <span>Promotion</span>
          </NavLink>
          <NavLink to="/product" onClick={() => setIsMobileMenuOpen(false)}>
            <FaTags />
            <span>Products</span>
          </NavLink>
          <NavLink to="/favorite" className="nav-favorite-link" onClick={() => setIsMobileMenuOpen(false)}>
            <FaHeart />
            <span>Favorite</span>
            {favoriteCount > 0 && (
              <span className="favorite-count-badge">{favoriteCount}</span>
            )}
          </NavLink>
          <NavLink to="/lucky-draws" className="nav-lucky-link" onClick={() => setIsMobileMenuOpen(false)}>
            <FaGift />
            <span>Lucky Draws</span>
            {spinCount > 0 && (
              <span className="lucky-count-badge">{spinCount}</span>
            )}
          </NavLink>
          <NavLink to="/cart" className="nav-cart-link" onClick={() => setIsMobileMenuOpen(false)}>
            <FaShoppingCart />
            <span>Cart</span>
            {cartCount > 0 && (
              <span className="cart-count-badge">{cartCount}</span>
            )}
          </NavLink>

          {/* Dynamic Login / Profile dropdown */}
          {isLoggedIn ? (
            <div className="nav-user-menu" ref={userMenuRef}>
              <button
                type="button"
                className={`nav-user-trigger ${showUserMenu ? "active" : ""}`}
                onClick={() => setShowUserMenu((open) => !open)}
                aria-haspopup="true"
                aria-expanded={showUserMenu}
              >
                {user?.profile_picture ? (
                  <img
                    src={resolveProfilePicture(user.profile_picture)}
                    alt={user?.name || "Profile"}
                    className="nav-user-avatar"
                    onError={(e) => {
                      e.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <span className="nav-user-avatar nav-user-avatar-fallback">
                    {initials}
                  </span>
                )}
                <span className="nav-user-name">
                  {user?.name ? user.name.split(" ")[0] : "Account"}
                </span>
                <FaChevronDown
                  size={11}
                  className={`nav-user-chevron ${showUserMenu ? "open" : ""}`}
                />
              </button>

              {showUserMenu && (
                <div className="user-dropdown" role="menu">
                  <div className="user-dropdown-header">
                    {user?.profile_picture ? (
                      <img
                        src={resolveProfilePicture(user.profile_picture)}
                        alt={user?.name || "Profile"}
                        className="user-dropdown-avatar"
                        onError={(e) => {
                          e.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <span className="user-dropdown-avatar user-dropdown-avatar-fallback">
                        {initials}
                      </span>
                    )}
                    <div className="user-dropdown-identity">
                      <strong>{user?.name || "Account"}</strong>
                      {user?.email && <span>{user.email}</span>}
                    </div>
                  </div>

                  <div className="user-dropdown-divider" />

                  <NavLink
                    to="/customer/profile"
                    className="user-dropdown-item"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <FaUserCircle /> My Profile
                  </NavLink>
                  <NavLink
                    to="/customer/orders"
                    className="user-dropdown-item"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <FaClipboardList /> My Orders
                  </NavLink>
                  <NavLink
                    to="/customer/settings"
                    className="user-dropdown-item"
                    onClick={() => setShowUserMenu(false)}
                  >
                    <FaCog /> Account Settings
                  </NavLink>

                  <div className="user-dropdown-divider" />

                  <button
                    type="button"
                    className="user-dropdown-item user-dropdown-logout"
                    onClick={handleLogout}
                  >
                    <FaSignOutAlt /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <NavLink to="/customer/login" onClick={() => setIsMobileMenuOpen(false)}>
              <FaUser />
              <span>Login</span>
            </NavLink>
          )}
        </nav>
      </header>

      {/* Event Popup */}
      {showPopup && event && (
        <div className="event-popup-overlay" onClick={() => setShowPopup(false)}>
          <div className="premium-event-popup-card" onClick={(e) => e.stopPropagation()}>
            <button className="popup-close-btn" onClick={() => setShowPopup(false)} aria-label="Close">
              <FaTimes />
            </button>

            {event.image && (
              <div className="popup-banner-container">
                <img
                  src={resolveProfilePicture(event.image)}
                  alt={event.title}
                  className="popup-banner-img"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              </div>
            )}

            <div className="popup-body-content">
              <div className="popup-promo-badge">
                <FaTags /> SPECIAL EVENT
              </div>
              <h2 className="popup-title">{event.title}</h2>
              
              {event.description && (
                <p className="popup-description">{event.description}</p>
              )}

              {/* Event Dates Badge */}
              <div className="popup-date-range">
                <span>
                  Active: {new Date(event.start_date.replace(/-/g, "/")).toLocaleDateString()} - {new Date(event.end_date.replace(/-/g, "/")).toLocaleDateString()}
                </span>
              </div>
            </div>

            <div className="popup-actions-row">
              {event.button_link ? (
                <button className="popup-action-btn-primary" onClick={handleVisit}>
                  <FaExternalLinkAlt /> {event.button_text || "Visit Event"}
                </button>
              ) : (
                <button className="popup-action-btn-primary" onClick={() => setShowPopup(false)}>
                  Close
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <main className="customer-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default memo(CustomerLayout);
