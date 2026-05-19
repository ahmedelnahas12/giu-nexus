import axios from "axios";

// 1. Create your centralized axios instance
const api = axios.create({
  baseURL: "http://localhost:5005/api/v1", // Keeping your base API route path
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
      // Clear out stored credentials from browser storage immediately
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      
      // Redirect the user back to the login page
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;