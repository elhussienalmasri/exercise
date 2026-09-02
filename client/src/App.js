import "./App.css";
import { useState } from "react";
import About from "./components/About";
import AddTask from "./components/AddTask";
import Tasks from "./components/Tasks";
import Navbar from "./components/Navbar";
import { BrowserRouter, Navigate, Routes, Route } from "react-router-dom";
import TaskState from "./context/tasks/TaskState";
import Alert from "./components/Alert";
import SignUp from "./components/Signup";
import Login from "./components/Login";
import { hasVisitorSession } from "./utils/auth";


function ProtectedRoute({ children }) {
  return hasVisitorSession() ? children : <Navigate to="/login" replace />;
}

function App() {
  const [alert, setAlert] = useState(null);

  const showAlert = (msg, type) => {
    setAlert({
      msg: msg,
      type: type,
    });
    setTimeout(() => {
      setAlert(null);
    }, 2000);
  };

  return (
    <>
      <TaskState>
        <BrowserRouter>
          <Navbar showAlert={showAlert} />
          <Alert alert={alert} />

          <div className="container my-5">
            <Routes>
              <Route path="/" element={<ProtectedRoute><Tasks showAlert={showAlert} /></ProtectedRoute>} />
              <Route path="/add" element={<ProtectedRoute><AddTask showAlert={showAlert} /></ProtectedRoute>} />
              <Route path="/about" element={<ProtectedRoute><About showAlert={showAlert} /></ProtectedRoute>} />
              <Route path="/login" element={<Login showAlert={showAlert} />} />
              <Route
                path="/signup"
                element={<SignUp showAlert={showAlert} />}
              />
            </Routes>
          </div>
        </BrowserRouter>
      </TaskState>
    </>
  );
}

export default App;
