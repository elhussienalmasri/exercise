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

      settasks((prevTasks) => prevTasks.concat(response.data.data));

      return {
        success: true,
        message: response.data.message || "Task added successfully",
      };
    } catch (error) {
      console.error("Error adding task:", error);

      return {
        success: false,
        message: error.response?.data?.message || "Failed to add task",
      };
    }
  };

  // delete a task
  const deleteTask = async (id) => {
    try {
      const { data } = await axiosInstance.delete(`/api/tasks/${id}`);

      const newTasks = tasks.filter((task) => task.id !== id);
      settasks(newTasks);

      return {
        success: true,
        message: data.message || "Task deleted successfully.",
      };
    } catch (error) {
      console.error("Error deleting task:", error);

      throw new Error(
        error.response?.data?.message || "Failed to delete task.",
      );
    }
  };

  // edit a task
  const editTask = async (id, title, description, tag) => {
    try {
      const { data } = await axiosInstance.put(`/api/tasks/${id}`, {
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

      return {
        success: true,
        message: data.message || "Task updated successfully.",
      };
    } catch (error) {
      console.error("Error editing task:", error);

      throw new Error(
        error.response?.data?.message || "Failed to update task.",
      );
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
