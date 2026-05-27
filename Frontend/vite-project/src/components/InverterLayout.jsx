import Header from './Header.jsx';
import Navbar from './Navbar.jsx';

const InverterLayout = ({ children }) => {
  return (
    <div className="dashboard-shell">
      <Header />
      <Navbar />
      <main className="dashboard-content">
        {children}
      </main>
    </div>
  );
};

export default InverterLayout;