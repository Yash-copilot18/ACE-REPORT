import { useNavigate } from 'react-router-dom';
import './NextPage.css';

const NextPage = () => {
  const navigate = useNavigate();

  return (
    <div className="dashboard-container">
      <div className="top-header">
        <div className="left-logo">
          <img src="/logo.jpeg" alt="Ace" />
        </div>

        <div className="title-section">
          <h3>SOLAR PLANT</h3>
          <h1>Ace Renew Tech</h1>
        </div>

        <div className="right-logo">
          <img src="/trinity-logo.png" alt="Trinity" />
        </div>
      </div>

      <div className="button-section">
        <button onClick={() => navigate('/inverter')}>
          INVERTER
        </button>

        <button>
          SMB
        </button>

        <button onClick={() => navigate('/wms')}>
          WMS
        </button>

        <button onClick={() => navigate('/dgr')}>
          DGR
        </button>
      </div>
    </div>
  );
};

export default NextPage;