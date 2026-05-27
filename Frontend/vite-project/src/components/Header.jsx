import logo from '../assets/logo.jpeg';
import trinityLogo from '../assets/Trinity logo.png';

const Header = ({ title = 'Ace Renew Tech' }) => {
  return (
    <header className="dashboard-header">
      <div className="dashboard-side-card">
        <div className="dashboard-logo-card">
          <img src={logo} alt="Company Logo" className="header-logo" />
        </div>
      </div>

      <div className="dashboard-title-group">
        <p className="plant-label">SOLAR PLANT</p>
        <h1>{title}</h1>
      </div>

      <div className="dashboard-side-card">
        <div className="dashboard-logo-card">
          <img src={trinityLogo} alt="Trinity Logo" className="header-logo" />
        </div>
      </div>
    </header>
  );
};

export default Header;
