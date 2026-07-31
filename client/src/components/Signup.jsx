import React, { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";

import axiosInstance from "../api/axios";

function SignUp(props) {
  const [credentials, setCredentials] = useState({
    email: "",
    name: "",
    password: "",
    cpassword: "",
  });
  let history = useNavigate();

  const location = useLocation();
  const onchange = (e) => {
    setCredentials({ ...credentials, [e.target.name]: e.target.value });

    const { password, cpassword } = credentials;
  };

  const handleClick = async (e) => {
    e.preventDefault();

    const { email, name, password, cpassword } = credentials;

    // CHECK PASSWORD BEFORE CREATING ACCOUNT
    if (password !== cpassword) {
      props.showAlert("Passwords didn't match! Try again.", "danger");

      return; // STOP HERE - DO NOT CREATE ACCOUNT
    }

    try {
      // CALL EXPRESS API ONLY IF PASSWORDS MATCH
      const response = await axiosInstance.post("/api/auth/signup", {
        email,
        name,
        password,
      });

      const result = response.data;

      if (result.success) {
        // save token if backend returns it
        if (result.access_token) {
          localStorage.setItem("token", result.access_token);
        }

        props.showAlert("Account created successfully", "success");

        history("/login");
      }
    } catch (error) {
      console.error(error);

      props.showAlert(
        error.response?.data?.message || "Something went wrong",
        "danger",
      );
    }
  };

  return (
    <>
      <div className="text-center">
        <h1>TASKBOOK</h1>
      </div>

      <form onSubmit={handleClick}>
        <div className="container my-5">
          <p className="text-center my-3">
            <i>New to TASKBOOK? 👉🏻Create a new account here! </i>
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
              required
            />
          </div>
          <div className="mb-3 ">
            <label htmlFor="name" className="form-label">
              Name
            </label>
            <input
              type="text"
              className="form-control"
              onChange={onchange}
              id="name"
              name="name"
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
              minLength={5}
              required
            />
          </div>
          <div className="mb-3 ">
            <label htmlFor="cpassword" className="form-label">
              Confirm Password
            </label>
            <input
              type="password"
              className="form-control"
              onChange={onchange}
              id="cpassword"
              name="cpassword"
              minLength={5}
              required
            />
          </div>
        </div>
        <div className="text-center">
          <button type="submit" className="btn btn-primary">
            SignUp
          </button>
        </div>
        <br />
        <p className="text-center last-para">
          Already have an account?{" "}
          <Link
            to="/login"
            className={`nav-link ${location.pathname === "/login" ? "active" : ""}`}
          >
            Login
          </Link>
        </p>
      </form>
    </>
  );
}

export default SignUp;
