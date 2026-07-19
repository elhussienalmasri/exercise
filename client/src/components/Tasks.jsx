import { useContext, useEffect, useRef, useState } from "react";
import TaskContext from "../context/tasks/taskContext";
import EditTask from "./EditTask";
import TaskItems from "./TaskItems";

function Tasks(props) {
  const context = useContext(TaskContext);
  const { tasks, editTask, getTask } = context;
  const [etask, setetask] = useState({
    id: "",
    title: "",
    description: "",
    tag: "default",
  });

  const [search, setSearch] = useState("");

  useEffect(() => {
    getTask();
    // eslint-disable-next-line
  }, []);

  useEffect(() => {}, [tasks]);

  const ref = useRef(null);
  const refclose = useRef(null);

  const updateTask = (currentTask) => {
    ref.current.click();
    setetask(currentTask);
  };

  const onchange = (e) => {
    setetask({ ...etask, [e.target.name]: e.target.value });
  };

  const handleEdit = async (e) => {
    e.preventDefault();

    const success = await editTask(
      etask._id,
      etask.title,
      etask.description,
      etask.tag,
    );

    if (success) {
      refclose.current.click();
      props.showAlert("Task updated successfully", "success");
    } else {
      props.showAlert("Failed to update task", "danger");
    }
  };
  return (
    <>
      <div className="my-5">
        <div>
          <h3>🧾 Your Tasks:</h3>
        </div>
        <div className="d-flex py-3     justify-content-center">
          <input
            className="form-control me-2"
            type="search"
            placeholder="Search"
            aria-label="Search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value.toLowerCase());
            }}
          />
        </div>
      </div>

      <EditTask
        reference={ref}
        closeref={refclose}
        etask={etask}
        onchange={onchange}
        handleChange={handleEdit}
      />

      <div className="row mb-5">
        <div className="mx-3">
          {tasks.length === 0 && "No tasks to display.."}
        </div>
        {tasks
          .filter(
            (item) =>
              item.title &&
              item.title.toLowerCase().includes(search.toLowerCase()),
          )

          .map((task) => {
            return (
              <TaskItems
                key={task._id}
                task={task}
                updateTask={updateTask}
                showAlert={props.showAlert}
              />
            );
          })}
      </div>
    </>
  );
}

export default Tasks;
