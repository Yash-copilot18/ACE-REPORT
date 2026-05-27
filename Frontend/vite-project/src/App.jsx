import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./Login";

import Dashboard from "./pages/Dashboard";

import InverterPage from "./pages/InverterPage";

import SMBPage from "./pages/SMBpage";

import WMSPage from "./pages/WMSPage";

import DGRPage from "./pages/DGRPage";

import "./App.css";

function App() {

  return (

    <BrowserRouter>

      <Routes>

        {/* LOGIN PAGE */}

        <Route
          path="/"
          element={<Login />}
        />

        {/* DASHBOARD PAGE */}

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        {/* INVERTER PAGE */}

        <Route
          path="/inverter"
          element={<InverterPage />}
        />

        {/* SMB PAGE */}

        <Route
          path="/smb"
          element={<SMBPage />}
        />

        {/* WMS PAGE */}

        <Route
          path="/wms"
          element={<WMSPage />}
        />

        {/* DGR PAGE */}

        <Route
          path="/dgr"
          element={<DGRPage />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;
