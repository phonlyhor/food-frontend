import { memo } from "react";
import { Link } from "react-router-dom";
import {
  FaFacebookF,
  FaInstagram,
  FaTiktok,
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaClock,
} from "react-icons/fa";
import "./Footer.css";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div className="footer-col footer-brand-col">
          <div className="footer-brand">
            LiiHorr<span>.</span>
          </div>
          <p className="footer-tagline">
            Delicious food, delivered fast and fresh — from the best kitchens
            near you straight to your door.
          </p>
          <div className="footer-social">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <FaFacebookF />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <FaInstagram />
            </a>
            <a
              href="https://tiktok.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
            >
              <FaTiktok />
            </a>
          </div>
        </div>

        <div className="footer-col">
          <h4>Explore</h4>
          <ul>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/product">Products</Link>
            </li>
            <li>
              <Link to="/promotion">Promotions</Link>
            </li>
            <li>
              <Link to="/favorite">Favorites</Link>
            </li>
            <li>
              <Link to="/lucky-draws">Lucky Draws</Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Account</h4>
          <ul>
            <li>
              <Link to="/customer/login">Login</Link>
            </li>
            <li>
              <Link to="/customer/register">Create Account</Link>
            </li>
            <li>
              <Link to="/customer/profile">My Profile</Link>
            </li>
            <li>
              <Link to="/cart">My Cart</Link>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Get in Touch</h4>
          <ul className="footer-contact">
            <li>
              <FaMapMarkerAlt />
              <span>Phnom Penh, Cambodia</span>
            </li>
            <li>
              <FaPhoneAlt />
              <span>+855 12 345 678</span>
            </li>
            <li>
              <FaEnvelope />
              <span>hello@liihorr.com</span>
            </li>
            <li>
              <FaClock />
              <span>7:00 AM – 10:00 PM, every day</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {year} LiiHorr. All rights reserved.</p>
        <div className="footer-legal-links">
          <Link to="/terms">Terms</Link>
          <Link to="/privacy">Privacy</Link>
        </div>
      </div>
    </footer>
  );
};

export default memo(Footer);
