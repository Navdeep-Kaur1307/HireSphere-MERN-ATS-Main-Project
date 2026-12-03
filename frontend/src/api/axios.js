
import axios from "axios";
import { API_BASE_URL } from "../config/config";

const API = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json"
    },
    withCredentials: true
});

// Attach JWT token automatically
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Handle API errors
API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            const status = error.response.status;

            console.error(
                "API Error:",
                error.response.data?.message || error.message
            );

            // Handle expired or invalid JWT
            if (
                status === 401 &&
                localStorage.getItem("token")
            ) {
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                window.location.href = "/login";
            }
        } else {
            console.error("Network Error:", error.message);
        }

        return Promise.reject(error);
    }
);

export default API;
