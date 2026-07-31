import "./App.css";
import { useState } from "react";
import About from "./components/About";
import AddTask from "./components/AddTask";
import Tasks from "./components/Tasks";
import Navbar from "./components/Navbar";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import TaskState from "./context/tasks/TaskState";
import Alert from "./components/Alert";
import SignUp from "./components/Signup";
import Login from "./components/Login";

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
              <Route path="/" element={<Tasks showAlert={showAlert} />} />
              <Route path="/add" element={<AddTask showAlert={showAlert} />} />
              <Route path="/about" element={<About showAlert={showAlert} />} />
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
