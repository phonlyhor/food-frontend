import React, { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars,
  faSearch,
  faBell,
  faCalendarAlt,
  faChevronDown,
} from "@fortawesome/free-solid-svg-icons";
import userAvatar from "../../Image/5864.png"; // bind the image to a variable
import "./Header.css";

const Header = ({ toggleSidebar }) => {
  const [currentDateTime, setCurrentDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentDateTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDateTime = currentDateTime.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });

  return (
    <header className="header-dashboard">
      <div className="header-left">
        <button className="sidebar-toggle-btn" onClick={toggleSidebar}>
          <FontAwesomeIcon icon={faBars} />
        </button>
        <div className="title-group">
          <h1>Dashboard</h1>
          <span className="breadcrumb">Home {">"} Dashboard</span>
        </div>
      </div>
      <div className="header-right">
        <div className="date-picker">
          <FontAwesomeIcon icon={faCalendarAlt} /> {formattedDateTime}
        </div>
        <div className="search-bar">
          <input type="text" placeholder="Search here..." />
          <FontAwesomeIcon icon={faSearch} />
        </div>
        <div className="notification">
          <FontAwesomeIcon icon={faBell} />
          <span className="badge">5</span>
        </div>
        <div className="user-profile">
          <img src={userAvatar} alt="User" />
          <FontAwesomeIcon icon={faChevronDown} />
        </div>
      </div>
    </header>
  );
};

export default Header;
