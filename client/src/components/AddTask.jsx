import React, { useContext, useState, useEffect } from "react";
import TaskContext from "../context/tasks/taskContext";
import { Link, useLocation } from "react-router-dom";

function AddTask(props) {
  const location = useLocation();
  const context = useContext(TaskContext);
  const { addTask, getTask } = context;

  const [task, setTask] = useState({ title: "", description: "", tag: "Todo" });

  const onchange = (e) => {
    setTask({ ...task, [e.target.name]: e.target.value });
  };

  const handleClick = async (e) => {
    e.preventDefault();

    if (!task.title.trim()) {
      props.showAlert("Title is required.", "danger");
      return;
    }

    if (!task.description.trim()) {
      props.showAlert("Description is required.", "danger");
      return;
    }

    const result = await addTask(task.title, task.description, task.tag);

    if (result.success) {
      setTask({
        title: "",
        description: "",
        tag: "",
      });

      props.showAlert(result.message, "success");
    } else {
      props.showAlert(result.message, "danger");
    }
  };

  useEffect(() => {
    getTask();
    // eslint-disable-next-line
  }, []);

  return (
    <div>
      <div className="my-4">
        <div className="text-center">
          <h3>✍🏻 Add A New Task:</h3>
        </div>
        <div className="mb-3 my-4">
          <label htmlFor="tag" className="form-label">
            Tag
          </label>
          <select
            className="form-select"
            aria-label="Default select example"
            id="tag"
            value={task.tag}
            onChange={onchange}
            name="tag"
          >
            <option value="Todo">Todo</option>
            <option value="Important">Important</option>
            <option value="Academic">Academic</option>
            <option value="Personal">Personal</option>
            <option value="Others">Others</option>
            <option value="Done">Done</option>
          </select>
        </div>
        <div className="mb-3 ">
          <label htmlFor="title" className="form-label">
            Title
          </label>
          <input
            type="text"
            className="form-control"
            id="title"
            value={task.title}
            onChange={onchange}
            name="title"
          />
        </div>
        <div className="mb-3">
          <label htmlFor="description" className="form-label">
            Description
          </label>
          <textarea
            className="form-control"
            id="description"
            name="description"
            value={task.description}
            onChange={onchange}
            rows="3"
            required
          ></textarea>
        </div>
        <div className="text-center">
          <button className="btn btn-primary" onClick={handleClick}>
            Add Task
          </button>
        </div>
      </div>

      <div className="text-center">
        <Link
          to="/"
          className={`nav-link ${location.pathname === "/" ? "active" : ""}`}
          aria-current="page"
        >
          Your Tasks
        </Link>
      </div>
    </div>
  );
}

export default AddTask;
