import TaskContext from "./taskContext";
import React, { useState } from "react";

import axiosInstance from "../../api/axios";

const TaskState = (props) => {
  const tasksInitial = [];

  const [tasks, settasks] = useState(tasksInitial);

  // get all tasks
  const getTask = async () => {
    try {
      const { data: result } = await axiosInstance.get("/api/tasks");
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
      const response = await axiosInstance.post("/api/tasks", {
        title,
        description,
        tag,
      });
      settasks((prevTasks) => prevTasks.concat(response.data));

      return true;
    } catch (error) {
      console.error("Error adding task:", error);
      return false;
    }
  };
  // delete a task
  const deleteTask = async (id) => {
    try {
      await axiosInstance.delete(`/api/tasks/${id}`);

      const newTasks = tasks.filter((task) => task.id !== id);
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
      await axiosInstance.put(`/api/tasks/${id}`, {
        id,
        title,
        description,
        tag,
      });

      const newTasks = [...tasks];

      for (let index = 0; index < newTasks.length; index++) {
        if (newTasks[index].id === id) {
          newTasks[index] = {
            ...newTasks[index],
            title,
            description,
            tag,
          };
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
