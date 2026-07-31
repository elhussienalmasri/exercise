import React, { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import axiosInstance from "../api/axios";

function Login(props) {
  const location = useLocation();
  const [credentials, setCredentials] = useState({ email: "", password: "" });
  let history = useNavigate();

  const onchange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });
  };

  const handleClick = async (e) => {
    e.preventDefault();

    try {
      const response = await axiosInstance.post("/api/auth/login", {
        email: credentials.email,
        password: credentials.password,
      });

      const result = response.data;

      if (result.success) {
        // Save Supabase access token
        localStorage.setItem("token", result.access_token);

        history("/");

        props.showAlert("Logged in successfully", "success");
      } else {
        props.showAlert("Invalid Credentials", "danger");
      }
    } catch (error) {
      console.error(error);

      props.showAlert(
        error.response?.data?.message || "Invalid Credentials",
        "danger",
      );
    }
  };

  return (
    <div>
      <div className="text-center my-4">
        <h1>TASKBOOK</h1>
      </div>

      <div className="container my-5">
        <p className="text-center">
          <i>Login to continue using TASKBOOK 😊 </i>
        </p>
        <div className="mb-3 ">
          <label htmlFor="email" className="form-label">
            Email address
          </label>
          <input
            type="email"
            className="form-control"
            onChange={onchange}
            id="email"
            name="email"
            placeholder="name@example.com"
          />
        </div>

        <div className="mb-3 ">
          <label htmlFor="password" className="form-label">
            Password
          </label>
          <input
            type="password"
            className="form-control"
            onChange={onchange}
            id="password"
            name="password"
          />
        </div>
      </div>
      <div className="text-center">
        <button className="btn btn-primary m-2" onClick={handleClick}>
          Login
        </button>
      </div>
      <br />
      <p className="text-center last-para">
        Don't have an account?{" "}
        <Link
          to="/signup"
          className={`nav-link ${
            location.pathname === "/signup" ? "active" : ""
          }`}
        >
          SignUp
        </Link>{" "}
      </p>
    </div>
  );
}

export default Login;
