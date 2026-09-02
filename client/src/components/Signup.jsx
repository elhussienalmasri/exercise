import React from "react";
import { Link, useNavigate } from "react-router-dom";
import EmbedWidget from "./EmbedWidget";
import api from "../api/axios";

function SignUp(props) {
  const navigate = useNavigate();

  return (
    <>
      <div className="text-center">
        <h1>TASKBOOK</h1>
      </div>

      <div className="container my-5">
        <p className="text-center my-3">
          <i>New to TASKBOOK? Create a new account here.</i>
        </p>
        <EmbedWidget
          scriptUrl={process.env.REACT_APP_SIGNUP_WIDGET_SCRIPT_URL}
          onAuthenticated={async ({ visitor }) => {
            try {
              await api.post("/api/visitors/signup", { visitorId: visitor.id, email: visitor.email });
              props.showAlert("Account created successfully", "success");
              navigate("/");
            } catch (error) {
              props.showAlert(error.response?.data?.message ?? "Unable to save your visitor ID.", "danger");
            }
          }}
        />
        <p className="text-center last-para">
          Already have an account?{" "}
          <Link to="/login" className="nav-link">Login</Link>
        </p>
      </div>
    </>
  );
}

export default SignUp;