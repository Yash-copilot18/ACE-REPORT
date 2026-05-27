// src/pages/Dashboard.jsx

import { useState } from "react";

import aceLogo from "../assets/logo.jpeg";
import trinityLogo from "../assets/Trinity logo.png";

import "./Dashboard.css";

export default function Dashboard() {

  const [showSmbDropdown, setShowSmbDropdown] = useState(false);

  const openInNewTab = (url) => {
    window.open(url, "_blank");
  };

  return (

    <div className="dashboard-page">

      {/* HEADER */}
      <div className="dashboard-header">

        <div className="logo-box">
          <img src={aceLogo} alt="Ace Logo" className="company-logo" />
        </div>

        <div className="title-section">
          <h3>SOLAR PLANT</h3>
          <h1>Ace Renew Tech</h1>
        </div>

        <div className="logo-box">
          <img src={trinityLogo} alt="Trinity Logo" className="company-logo" />
        </div>

      </div>

      {/* MENU BUTTONS */}
      <div className="menu-section">

        {/* INVERTER */}
        <button
          className="menu-btn active-btn"
          onClick={() => openInNewTab("/inverter")}
        >
          INVERTER
        </button>

        {/* SMB WITH DROPDOWN */}
        <div
          className="smb-wrapper"
          onMouseLeave={() => setShowSmbDropdown(false)}
        >
          <button
            className="menu-btn"
            onClick={() => setShowSmbDropdown((prev) => !prev)}
          >
            SMB ▾
          </button>

          {showSmbDropdown && (
            <div className="smb-dropdown">
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <div
                  key={n}
                  className="smb-dropdown-item"
                  onClick={() => {
                    setShowSmbDropdown(false);
                    openInNewTab(`/smb?smb_no=${n}`);
                  }}
                >
                  SMB {n}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* WMS */}
        <button
          className="menu-btn"
          onClick={() => openInNewTab("/wms")}
        >
          WMS
        </button>

        {/* DGR */}
        <button
          className="menu-btn"
          onClick={() => openInNewTab("/dgr")}
        >
          DGR
        </button>

      </div>

    </div>
  );
}