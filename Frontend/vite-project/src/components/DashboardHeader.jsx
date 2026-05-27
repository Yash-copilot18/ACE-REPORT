import React from 'react';
import trinityLogo from '../assets/Trinity logo.png';
import rightLogo from '../assets/logo.jpeg';

const DashboardHeader = ({ title = 'Ace Renew Tech' }) => {
  return (
    <header className="dashboard-header">
      <div className="dashboard-side-card">
        <div className="dashboard-logo-card">
          <img
            src={trinityLogo}
            alt="Trinity Logo"
            className="logo-image"
          />
        </div>
      </div>

      <div className="dashboard-title-group">
        <p className="plant-label">SOLAR PLANT</p>
        <h1>{title}</h1>
      </div>

      <div className="dashboard-side-card">
        <div className="dashboard-logo-card">
          <img
            src={rightLogo}
            alt="Right Logo"
            className="logo-image"
          />
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
