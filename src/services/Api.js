import axios from "axios";

const baseConfig = {
  baseURL: import.meta.env.VITE_API_URL, // Laravel API
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
};

// ---------------------------------------------------------------------
// Customer-facing instance — uses the "token" key
// ---------------------------------------------------------------------
const Api = axios.create(baseConfig);

Api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

Api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.dispatchEvent(new Event("auth-changed"));
    }
    return Promise.reject(error);
  },
);

// ---------------------------------------------------------------------
// Admin-facing instance — uses the "admin_token" key
// ---------------------------------------------------------------------
export const AdminApi = axios.create(baseConfig);

AdminApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("admin_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

AdminApi.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");
      window.dispatchEvent(new Event("auth-changed"));
      window.location.href = "/admin";
    }
    return Promise.reject(error);
  },
);

export default Api;
