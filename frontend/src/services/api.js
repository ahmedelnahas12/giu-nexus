import axios from "axios";

const api = axios.create({
  // Use CRA dev proxy (package.json → localhost:5005) to avoid CORS issues
  baseURL: process.env.REACT_APP_API_URL || "/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

// 2. Request Interceptor: Attach the token automatically to every request
api.interceptors.request.use(
  (config) => {
    // Read the token directly from localStorage as per the project rubric
    const token = localStorage.getItem("token");
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 3. Response Interceptor: Automatically handle 401 token expiration errors
api.interceptors.response.use(
  (response) => response, // Let successful responses pass right through
  (error) => {
    // Check if the backend returns a 401 Unauthorized error code
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      const publicPaths = ["/", "/login", "/register", "/forgot-password", "/jobs"];
      const isPublicPath = publicPaths.some((path) =>
        window.location.pathname.startsWith(path)
      );

      if (!isPublicPath) {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default api;