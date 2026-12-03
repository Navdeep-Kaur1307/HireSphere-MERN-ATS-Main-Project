
const API_BASE_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const SOCKET_URL = (
    import.meta.env.VITE_SOCKET_URL ||
    API_BASE_URL.replace(/\/api$/i, "")
).replace(/\/+$/, "");

const APP_NAME = "HireSphere";

export {
    API_BASE_URL,
    SOCKET_URL,
    APP_NAME
};
