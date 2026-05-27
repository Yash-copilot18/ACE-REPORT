// src/pages/Login.jsx

import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

import "./Login.css";

export default function Login() {

  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {

    e.preventDefault();

    try {

      setLoading(true);

      const response = await axios.post(
        "http://127.0.0.1:8000/login",
        {
          username,
          password,
        }
      );

      if (response.data.success) {

        navigate("/dashboard");
      }

    } catch (error) {

      alert("Invalid Credentials");
    }

    finally {

      setLoading(false);
    }
  };

  return (

    <div className="login-page">

      {/* BACKGROUND GLOW */}

      <div className="bg-glow bg1"></div>
      <div className="bg-glow bg2"></div>

      {/* LOGIN CARD */}

      <div className="login-card">

        {/* TITLE */}

        <h3 className="plant-text">
          SOLAR PLANT
        </h3>

        <h1 className="main-title">
          Ace Renew Tech
        </h1>

        <h2 className="login-title">
          Login
        </h2>

        {/* FORM */}

        <form onSubmit={handleLogin}>

          <div className="input-group">

            <label>
              Username
            </label>

            <input
              type="text"
              placeholder="Enter username"
              value={username}
              onChange={(e) =>
                setUsername(e.target.value)
              }
            />

          </div>

          <div className="input-group">

            <label>
              Password
            </label>

            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
            />

          </div>

          <button
            type="submit"
            className="login-btn"
          >

            {
              loading
                ? "LOGGING IN..."
                : "LOGIN"
            }

          </button>

        </form>

        {/* DEMO */}

        <div className="demo-box">

          <p>
            Demo Credentials
          </p>

          <span>
            admin / admin123
          </span>

          <span>
            user / user123
          </span>

        </div>

      </div>

    </div>
  );
}