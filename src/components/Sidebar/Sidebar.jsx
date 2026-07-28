import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AdminApi } from "../../services/Api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTachometerAlt,
  faThLarge,
  faBox,
  faImage,
  faTags,
  faTicketAlt,
  faClipboardList,
  faUsers,
  faComments,
  faSignOutAlt,
  faCalendarAlt,
} from "@fortawesome/free-solid-svg-icons";
import "./Sidebar.css";

const links = [
  { to: "/admin/dashboard", icon: faTachometerAlt, label: "Dashboard" },
  { to: "/admin/dashboard/categories", icon: faThLarge, label: "Categories" },
  { to: "/admin/dashboard/products", icon: faBox, label: "Products" },
  { to: "/admin/dashboard/banners", icon: faImage, label: "Banners" },
  { to: "/admin/dashboard/promotions", icon: faTags, label: "Promotions" },
  { to: "/admin/dashboard/coupons", icon: faTicketAlt, label: "Coupons" },
  { to: "/admin/dashboard/events", icon: faCalendarAlt, label: "Events" },
  {
    to: "/admin/dashboard/lucky-draws",
    icon: faCalendarAlt,
    label: "Lucky Draws",
  },
  { to: "/admin/dashboard/orders", icon: faClipboardList, label: "Orders" },
  { to: "/admin/dashboard/reports", icon: faComments, label: "Reports" },
  { to: "/admin/dashboard/customers", icon: faUsers, label: "Customers" },
];

const Sidebar = ({ isOpen, setIsSidebarOpen }) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      // AdminApi automatically attaches admin_token via its interceptor
      await AdminApi.post("/logout");
    } catch (error) {
      console.log(error.response?.data);
    } finally {
      // Clear only the admin-specific keys — never touch the customer's "token"/"user"
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");

      window.dispatchEvent(new Event("auth-changed"));

      navigate("/admin");
    }
  };

  return (
    <>
      <div 
        className={`sidebar-overlay ${isOpen ? 'show' : ''}`} 
        onClick={() => setIsSidebarOpen(false)}
      ></div>
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <h1>Admin Dashboard</h1>
        </div>

        <ul>
        {links.map(({ to, icon, label }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === "/admin/dashboard"}
              className={({ isActive }) => (isActive ? "active" : "")}
              onClick={() => setIsSidebarOpen(false)}
            >
              <FontAwesomeIcon icon={icon} /> <span>{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>

      <button className="logout-button" onClick={handleLogout}>
        <FontAwesomeIcon icon={faSignOutAlt} /> <span>Logout</span>
      </button>
    </aside>
    </>
  );
};

export default Sidebar;
