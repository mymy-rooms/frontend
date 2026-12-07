import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

export const api = axios.create({
    baseURL: API_BASE_URL,
    headers: { "Content-Type": "application/json" },

});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

api.interceptors.response.use((response) => response.data.data,
    (error) => {
        if (error.response?.status === 401 && !error.config.url.includes("/login")) {
            localStorage.removeItem("accessToken");
            window.location.href = "/login";
        }
        const message = error.response?.data?.message || "요청 중 오류가 발생했습니다.";
        return Promise.reject(new Error(message));
    }
)