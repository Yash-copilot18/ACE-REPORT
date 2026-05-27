import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const smbItems = ['SMB 1', 'SMB 2', 'SMB 3'];

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [isSmbOpen, setIsSmbOpen] = useState(false);
  const [activeSmbItem, setActiveSmbItem] = useState('SMB 1');

  const isRouteActive = (route) => location.pathname === route;

  const handleNavigate = (route) => {
    setIsSmbOpen(false);
    navigate(route);
  };

  const handleSmbToggle = () => {
    setIsSmbOpen((prev) => !prev);
  };

  const handleSmbItemClick = (item) => {
    setActiveSmbItem(item);
    setIsSmbOpen(false);
  };

  return (
    <nav className="dashboard-nav">
      <button
        className={`nav-button ${isRouteActive('/inverter') ? 'active' : ''}`}
        onClick={() => handleNavigate('/inverter')}
        type="button"
      >
        INVERTER
      </button>

      <div className="smb-menu-container">
        <button
          className={`nav-button smb-toggle ${isSmbOpen ? 'active' : ''}`}
          onClick={handleSmbToggle}
          type="button"
          aria-expanded={isSmbOpen}
        >
          SMB
          <span className={`smb-chevron ${isSmbOpen ? 'open' : ''}`}>▾</span>
        </button>

        <div className={`smb-submenu ${isSmbOpen ? 'open' : ''}`}>
          {smbItems.map((item) => (
            <button
              key={item}
              className={`submenu-item ${activeSmbItem === item ? 'active' : ''}`}
              type="button"
              onClick={() => handleSmbItemClick(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <button
        className={`nav-button ${isRouteActive('/wms') ? 'active' : ''}`}
        onClick={() => handleNavigate('/wms')}
        type="button"
      >
        WMS
      </button>

      <button
        className={`nav-button ${isRouteActive('/dgr') ? 'active' : ''}`}
        onClick={() => handleNavigate('/dgr')}
        type="button"
      >
        DGR
      </button>
    </nav>
  );
};

export default Navbar;
