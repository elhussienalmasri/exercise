import TaskContext from "./taskContext";
import React, { useState } from "react";

const TaskState = (props) => {
  const tasksInitial = [];

  const [tasks, settasks] = useState(tasksInitial);

  // get all tasks
  const getTask = async () => {
    try {
      const response = await fetch("/api/tasks", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const result = await response.json();
      settasks(result.data);

      return true;
    } catch (error) {
      console.error("Error fetching tasks:", error);
      return false;
    }
  };

  // add a task
  const addTask = async (title, description, tag) => {
    try {
      const response = await fetch("/api/tasks/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, description, tag }),
      });

      if (!response.ok) {
        throw new Error("Failed to add task");
      }

      const task = await response.json();
      settasks((prevTasks) => prevTasks.concat(task));

      return true;
    } catch (error) {
      console.error("Error adding task:", error);
      return false;
    }
  };

  // delete a task
  const deleteTask = async (id) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      await response.json();

      const newTasks = tasks.filter((task) => task._id !== id);
      settasks(newTasks);

      return true;
    } catch (error) {
      console.error("Error deleting task:", error);
      return false;
    }
  };

  // edit a task
  const editTask = async (id, title, description, tag) => {
    try {
      const response = await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, title, description, tag }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      await response.json();

      const newTasks = JSON.parse(JSON.stringify(tasks));

      for (let index = 0; index < newTasks.length; index++) {
        if (newTasks[index]._id === id) {
          newTasks[index].title = title;
          newTasks[index].description = description;
          newTasks[index].tag = tag;
          break;
        }
      }

      settasks(newTasks);
      return true;
    } catch (error) {
      console.error("Error editing task:", error);
      return false;
    }
  };

  return (
    <TaskContext.Provider
      value={{ tasks, getTask, addTask, deleteTask, editTask }}
    >
      {props.children}
    </TaskContext.Provider>
  );
};

export default TaskState;
