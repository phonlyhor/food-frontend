import { memo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Api from "../../services/Api";
import "./Logins.css";

const MailIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  >
    <rect
      x="2.5"
      y="4.5"
      width="19"
      height="15"
      rx="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="m3.5 6 8.5 6.5L20.5 6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const LockIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  >
    <rect
      x="4.5"
      y="10.5"
      width="15"
      height="10"
      rx="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8 10.5V7.5a4 4 0 0 1 8 0v3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const EyeIcon = ({ open }) => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  >
    {open ? (
      <>
        <path
          d="M1.5 12S5 5 12 5s10.5 7 10.5 7-3.5 7-10.5 7S1.5 12 1.5 12Z"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle
          cx="12"
          cy="12"
          r="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ) : (
      <>
        <path d="M3 3l18 18" strokeLinecap="round" strokeLinejoin="round" />
        <path
          d="M10.6 5.2A10.9 10.9 0 0 1 12 5c7 0 10.5 7 10.5 7a13.5 13.5 0 0 1-3.1 3.9M6.6 6.6C3.4 8.6 1.5 12 1.5 12S5 19 12 19a10.6 10.6 0 0 0 4-.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M9.9 9.9a3 3 0 0 0 4.2 4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    )}
  </svg>
);

const ScooterIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  >
    <circle cx="6" cy="18" r="2.2" />
    <circle cx="18" cy="18" r="2.2" />
    <path
      d="M6 18h6l2-6h4M12 12l-2-4H7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M14 6h2.5l1.5 3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const GoogleIcon = () => (
  <svg viewBox="0 0 48 48" width="18" height="18">
    <path
      fill="#FFC107"
      d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.6-6 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34.6 6 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.4-.4-3.5z"
    />
    <path
      fill="#FF3D00"
      d="M6.3 14.7l6.6 4.8C14.6 15.9 18.9 13 24 13c3 0 5.8 1.1 7.9 3l5.7-5.7C34.6 6 29.6 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"
    />
    <path
      fill="#4CAF50"
      d="M24 44c5.5 0 10.4-1.9 14.3-5.1l-6.6-5.5C29.6 35.4 26.9 36 24 36c-5.2 0-9.7-3.3-11.3-8l-6.6 5.1C9.5 39.6 16.2 44 24 44z"
    />
    <path
      fill="#1976D2"
      d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4 5.5l6.6 5.5C41.6 35.9 44 30.4 44 24c0-1.2-.1-2.4-.4-3.5z"
    />
  </svg>
);

const FacebookIcon = () => (
  <svg viewBox="0 0 24 24" width="18" height="18">
    <path
      fill="#1877F2"
      d="M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.09 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.02 1.79-4.7 4.53-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.95.93-1.95 1.89v2.26h3.32l-.53 3.49h-2.79V24C19.61 23.09 24 18.1 24 12.07Z"
    />
  </svg>
);

const HIGHLIGHTS = [
  {
    title: "Delicious food",
    accent: "delivered to you",
    body: "Order your favorite meals from the best restaurants near you.",
    card: {
      title: "Fast Delivery",
      body: "Get your food delivered fast and fresh",
    },
  },
];

const Login = () => {
  // ← Renamed for convention
  const navigate = useNavigate();

  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);

  const slide = HIGHLIGHTS[0];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    // Clear field error on change
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});
    setServerError(null);

    try {
      const res = await Api.post("/login", {
        email: form.email.trim(),
        password: form.password,
        remember,
      });

      const token = res.data?.token || res.data?.access_token;
      if (token) {
        localStorage.setItem("token", token);
        // Optional: store user info
        // localStorage.setItem("user", JSON.stringify(res.data.user));
      }

      navigate("/");
    } catch (err) {
      console.error(err);
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else {
        setServerError(
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Invalid email or password.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-shell">
        {/* Left panel */}
        <aside className="login-hero">
          <div className="login-hero-overlay" />

          <div className="login-hero-top">
            <div className="login-hero-brand">
              LiiHorr<span>.</span>
            </div>
          </div>

          <div className="login-hero-copy">
            <h1>
              {slide.title}
              <br />
              <span>{slide.accent}</span>
            </h1>
            <p>{slide.body}</p>
          </div>

          <div className="login-hero-bottom">
            <div className="login-hero-card">
              <div className="login-hero-card-icon">
                <ScooterIcon />
              </div>
              <div>
                <strong>{slide.card.title}</strong>
                <p>{slide.card.body}</p>
              </div>
            </div>

            <div className="login-hero-dots">
              <span className="active" />
              <span />
              <span />
            </div>
          </div>
        </aside>

        {/* Right panel */}
        <main className="login-form-panel">
          <div className="login-topline">
            <span />
            <p>
              Don't have an account?{" "}
              <Link to="/customer/register">Register</Link>
            </p>
          </div>

          <div className="login-form-wrap">
            <h2>
              Welcome back <span className="login-wave">👋</span>
            </h2>
            <p className="login-subtitle">
              Login to continue your foodie journey
            </p>

            {serverError && (
              <div className="login-server-error">{serverError}</div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="login-field">
                <label htmlFor="email">Email address</label>
                <div className="login-input-icon">
                  <MailIcon />
                  <input
                    id="email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="phonlyhorcoding@gmail.com"
                    value={form.email}
                    onChange={handleChange}
                    required
                  />
                </div>
                {errors.email && (
                  <span className="login-field-error">{errors.email[0]}</span>
                )}
              </div>

              <div className="login-field">
                <label htmlFor="password">Password</label>
                <div className="login-input-icon">
                  <LockIcon />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    <EyeIcon open={showPassword} />
                  </button>
                </div>
                {errors.password && (
                  <span className="login-field-error">
                    {errors.password[0]}
                  </span>
                )}
              </div>

              <div className="login-row">
                <label className="login-remember">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                  />
                  Remember me
                </label>
                <Link to="/forgot-password" className="login-forgot">
                  Forgot password?
                </Link>
              </div>

              <button
                type="submit"
                className="login-submit"
                disabled={submitting}
              >
                {submitting ? "Signing in…" : "Login"}
              </button>
            </form>

            <div className="login-divider">
              <span />
              <p>or continue with</p>
              <span />
            </div>

            <div className="login-social">
              <button type="button" className="login-social-btn">
                <GoogleIcon /> Continue with Google
              </button>
              <button type="button" className="login-social-btn">
                <FacebookIcon /> Continue with Facebook
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default memo(Login);
