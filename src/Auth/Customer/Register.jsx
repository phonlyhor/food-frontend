import { memo, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import Api from "../../services/Api";
import "./Logins.css";

const UserIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  >
    <circle
      cx="12"
      cy="8"
      r="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M4.5 20c1.2-3.6 4.2-5.5 7.5-5.5s6.3 1.9 7.5 5.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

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

const PhoneIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  >
    <path
      d="M4.5 5.5c0-.6.4-1 1-1H8l1.5 4-2 1.5a12 12 0 0 0 5 5l1.5-2 4 1.5v2.5c0 .6-.4 1-1 1C10.5 18.5 5.5 13.5 4.5 5.5Z"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const PinIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  >
    <path
      d="M12 21s7-6.5 7-11.5a7 7 0 1 0-14 0C5 14.5 12 21 12 21Z"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <circle
      cx="12"
      cy="9.5"
      r="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const CalendarIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="18"
    height="18"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
  >
    <rect
      x="3.5"
      y="5"
      width="17"
      height="16"
      rx="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M8 3v4M16 3v4M3.5 10h17"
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

const emptyForm = {
  name: "",
  email: "",
  password: "",
  password_confirmation: "",
  gender: "",
  date_of_birth: "",
  phone_number: "",
  address: "",
};

const Register = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState(emptyForm);
  const [profilePicture, setProfilePicture] = useState(null);
  const [preview, setPreview] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfilePicture(file);
      setPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError(null);
    setErrors({});

    if (!agreed) {
      setServerError("Please agree to the Terms & Privacy Policy to continue.");
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("email", form.email);
      fd.append("password", form.password);
      fd.append("password_confirmation", form.password_confirmation);
      fd.append("gender", form.gender);
      if (form.date_of_birth) fd.append("date_of_birth", form.date_of_birth);
      if (form.phone_number) fd.append("phone_number", form.phone_number);
      if (form.address) fd.append("address", form.address);
      if (profilePicture) fd.append("profile_picture", profilePicture);

      // Adjust this path to match your actual route for AuthController@register_user
      await Api.post("/register", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      navigate("/customer/login", { state: { registered: true } });
    } catch (err) {
      if (err.response?.status === 422) {
        setErrors(err.response.data.errors || {});
      } else {
        setServerError(
          err.response?.data?.message ||
            "Something went wrong. Please try again.",
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="login-screen">
      <div className="login-shell">
        {/* Left panel — brand hero.
            NOTE: swap `.login-hero` background-image in Login.css for your own
            licensed food photography — a gradient placeholder is used here so
            nothing copyrighted gets shipped by default. */}
        <aside className="login-hero">
          <div className="login-hero-overlay" />

          <div className="login-hero-top">
            <div className="login-hero-brand">
              LiiHorr<span>.</span>
            </div>
          </div>

          <div className="login-hero-copy">
            <h1>
              Join the table,
              <br />
              <span>eat better today</span>
            </h1>
            <p>
              Create an account to order from the best restaurants near you,
              track deliveries, and save your favorites.
            </p>
          </div>

          <div className="login-hero-bottom">
            <div className="login-hero-card">
              <div className="login-hero-card-icon">
                <ScooterIcon />
              </div>
              <div>
                <strong>Fast Delivery</strong>
                <p>Get your food delivered fast and fresh</p>
              </div>
            </div>

            <div className="login-hero-dots">
              <span />
              <span className="active" />
              <span />
            </div>
          </div>
        </aside>

        {/* Right panel — the register form */}
        <main className="login-form-panel">
          <div className="login-topline">
            <span />
            <p>
              Already have an account? <Link to="/customer/login">Login</Link>
            </p>
          </div>

          <div className="login-form-wrap">
            <h2>
              Create account <span className="login-wave">🍽️</span>
            </h2>
            <p className="login-subtitle">
              Sign up and start your foodie journey
            </p>

            {serverError && (
              <div className="login-server-error">{serverError}</div>
            )}

            <form onSubmit={handleSubmit} noValidate>
              <div className="login-field">
                <label htmlFor="name">Full name</label>
                <div className="login-input-icon">
                  <UserIcon />
                  <input
                    id="name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder="Sok Dara"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                {errors.name && (
                  <span className="login-field-error">{errors.name[0]}</span>
                )}
              </div>

              <div className="login-field">
                <label htmlFor="email">Email address</label>
                <div className="login-input-icon">
                  <MailIcon />
                  <input
                    id="email"
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="example@gmail.com"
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
                    autoComplete="new-password"
                    placeholder="At least 8 characters"
                    value={form.password}
                    onChange={handleChange}
                    minLength={8}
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

              <div className="login-field">
                <label htmlFor="password_confirmation">Confirm password</label>
                <div className="login-input-icon">
                  <LockIcon />
                  <input
                    id="password_confirmation"
                    type={showConfirm ? "text" : "password"}
                    name="password_confirmation"
                    autoComplete="new-password"
                    placeholder="Re-enter password"
                    value={form.password_confirmation}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    className="login-password-toggle"
                    onClick={() => setShowConfirm((s) => !s)}
                    aria-label={showConfirm ? "Hide password" : "Show password"}
                  >
                    <EyeIcon open={showConfirm} />
                  </button>
                </div>
                {errors.password_confirmation && (
                  <span className="login-field-error">
                    {errors.password_confirmation[0]}
                  </span>
                )}
              </div>

              <div className="register-grid-2">
                <div className="login-field">
                  <label htmlFor="gender">Gender</label>
                  <select
                    id="gender"
                    name="gender"
                    className="login-select"
                    value={form.gender}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                  {errors.gender && (
                    <span className="login-field-error">
                      {errors.gender[0]}
                    </span>
                  )}
                </div>

                <div className="login-field">
                  <label htmlFor="date_of_birth">Date of birth</label>
                  <div className="login-input-icon">
                    <CalendarIcon />
                    <input
                      id="date_of_birth"
                      type="date"
                      name="date_of_birth"
                      value={form.date_of_birth}
                      onChange={handleChange}
                    />
                  </div>
                  {errors.date_of_birth && (
                    <span className="login-field-error">
                      {errors.date_of_birth[0]}
                    </span>
                  )}
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="phone_number">Phone number</label>
                <div className="login-input-icon">
                  <PhoneIcon />
                  <input
                    id="phone_number"
                    type="tel"
                    name="phone_number"
                    autoComplete="tel"
                    placeholder="012 345 678"
                    value={form.phone_number}
                    onChange={handleChange}
                  />
                </div>
                {errors.phone_number && (
                  <span className="login-field-error">
                    {errors.phone_number[0]}
                  </span>
                )}
              </div>

              <div className="login-field">
                <label htmlFor="address">Address</label>
                <div className="login-input-icon">
                  <PinIcon />
                  <input
                    id="address"
                    type="text"
                    name="address"
                    autoComplete="street-address"
                    placeholder="Street, city"
                    value={form.address}
                    onChange={handleChange}
                  />
                </div>
                {errors.address && (
                  <span className="login-field-error">{errors.address[0]}</span>
                )}
              </div>

              <div className="login-field">
                <label htmlFor="profile_picture">
                  Profile picture (optional)
                </label>
                <input
                  id="profile_picture"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="register-file-input"
                />
                {preview && (
                  <div className="register-avatar-preview">
                    <img src={preview} alt="Profile preview" />
                  </div>
                )}
                {errors.profile_picture && (
                  <span className="login-field-error">
                    {errors.profile_picture[0]}
                  </span>
                )}
              </div>

              <div className="login-row">
                <label className="login-remember">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                  />
                  I agree to the Terms &amp; Privacy Policy
                </label>
              </div>

              <button
                type="submit"
                className="login-submit"
                disabled={submitting}
              >
                {submitting ? "Creating account…" : "Create Account"}
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
};

export default memo(Register);
