import React, { useContext } from "react";
import TaskContext from "../context/tasks/taskContext";
import "./taskitem.css";
function TaskItems(props) {
  const { task, updateTask } = props;

  const context = useContext(TaskContext);
  const { deleteTask } = context;

  const handleDelete = async () => {
    const success = await deleteTask(task._id);

    if (success) {
      props.showAlert("Task deleted successfully", "success");
    } else {
      props.showAlert("Failed to delete task", "danger");
    }
  };

  let date = new Date(task.createdAt).toISOString().split("T")[0];

  return (
    <div className="col-sm-4 col-md-3 my-2 ">
      <div className="card mh-100">
        <div className="card-body">
          <div className="d-flex align-items-center justify-content-between">
            <h5 className="card-title">{task.title} </h5>
            <p>
              <i
                className="fa-regular fa-trash-can mx-2"
                onClick={handleDelete}
              />
              <i
                className="fa-regular fa-pen-to-square mx-2"
                onClick={() => {
                  updateTask(task);
                }}
              />
            </p>
          </div>
          <p>
            <b>{task.tag}</b>
          </p>
          <p className="card-text">{task.description}</p>
          <p className="text-secondary small text-end ">
            <small>{date} </small>
          </p>
        </div>
      </div>
    </div>
  );
}

export default TaskItems;
