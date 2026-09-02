import axios from "axios";

export const API_URL = process.env.REACT_APP_API_URL ?? "http://localhost:5000";

const axiosInstance = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const widgetId = localStorage.getItem("taskapp_active_widget_id");
    const token = widgetId ? localStorage.getItem(`widget_visitor_token_${widgetId}`) : null;

    if (token) config.headers.Authorization = `Bearer ${token}`;
    if (widgetId) config.headers["X-Widget-Id"] = widgetId;

    return config;
  },
  (error) => Promise.reject(error),
);

export default axiosInstance;