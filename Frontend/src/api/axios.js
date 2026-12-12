import axios from "axios";

const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, "");
const baseURL = configuredBaseUrl && /^https?:\/\/[^/?#]+$/i.test(configuredBaseUrl)
    ? `${configuredBaseUrl}/api`
    : configuredBaseUrl || "/api";

const api = axios.create({
    baseURL,
    withCredentials: true,
    timeout: 15000,
});

api.interceptors.request.use((config) => {
    const token = sessionStorage.getItem("notifier_token");

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
});

export default api;