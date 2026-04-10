import axios from "axios";

const API_URL = "http://localhost:5000/api/tasks";

export const getMyTasks = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${API_URL}/my`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const getAllTasks = async () => {
  const token = localStorage.getItem("token");

  const response = await axios.get(`${API_URL}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.data;
};

export const updateTaskStatus = async (taskId, status, comment) => {
  const token = localStorage.getItem("token");

  const response = await axios.put(
    `http://localhost:5000/api/tasks/${taskId}/status`,
    {
      status,
      comment,
    },
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  return response.data;
};