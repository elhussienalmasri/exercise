import React from "react";
import { useNavigate, Link } from "react-router-dom";
import EmbedWidget from "./EmbedWidget";
import api from "../api/axios";

function Login(props) {
  const navigate = useNavigate();

  return (
    <div>
      <div className="text-center my-4">
        <h1>TASKBOOK</h1>
      </div>

      <div className="container my-5">
        <p className="text-center">
          <i>Login to continue using TASKBOOK 😊 </i>
        </p>
        <EmbedWidget
          scriptUrl={process.env.REACT_APP_LOGIN_WIDGET_SCRIPT_URL}
          onAuthenticated={async ({ visitor }) => {
            try {
              await api.post("/api/visitors/login", { visitorId: visitor.id });
              props.showAlert("Logged in successfully", "success");
              navigate("/");
            } catch (error) {
              props.showAlert(
                error.response?.data?.message ?? "This visitor has not signed up yet.",
                "danger",
              );
            }
          }}
        />
      </div>
      <br />
      <p className="text-center last-para">
        Don't have an account?{" "}
        <Link to="/signup" className="nav-link">SignUp</Link>{" "}
      </p>
    </div>
  );
}

export default Login;