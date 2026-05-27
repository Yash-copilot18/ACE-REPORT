import { Outlet } from 'react-router-dom';
import Header from './Header.jsx';
import Navbar from './Navbar.jsx';

const DashboardLayout = () => {
  return (
    <div className="dashboard-shell">
      <Header />
      <Navbar />
      <main className="dashboard-content">
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;
