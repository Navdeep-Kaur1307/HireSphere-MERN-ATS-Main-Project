
import {
    createContext,
    useContext,
    useState,
    useEffect,
    useCallback,
    useMemo
} from "react";

import API from "../api/axios";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    // Initialize user from localStorage
    const [user, setUser] = useState(() => {
        try {
            const savedUser = localStorage.getItem("user");
            return savedUser ? JSON.parse(savedUser) : null;
        } catch (error) {
            localStorage.removeItem("user");
            return null;
        }
    });

    // Initialize token from localStorage
    const [token, setToken] = useState(() => {
        return localStorage.getItem("token") || null;
    });

    const [loading, setLoading] = useState(true);

    // Save authentication data
    const saveAuthData = useCallback((userData, authToken) => {

        if (!userData || !authToken) {
            throw new Error("User data and token are required");
        }

        localStorage.setItem("token", authToken);
        localStorage.setItem("user", JSON.stringify(userData));

        setToken(authToken);
        setUser(userData);

    }, []);

    // Login user
    // Login user
const login = useCallback(async (credentials) => {

    const loginData = {
        ...credentials,
        email: credentials.email.trim().toLowerCase()
    };

    const response = await API.post(
        "/auth/login",
        loginData
    );

    const { user: userData, token: authToken } = response.data;

    saveAuthData(userData, authToken);

    return response.data;

}, [saveAuthData]);

    // Register user
    const register = useCallback(async (userData) => {

        const response = await API.post(
            "/auth/register",
            userData
        );

        return response.data;

    }, []);

    // Logout user
    const logout = useCallback(() => {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setToken(null);
        setUser(null);

    }, []);

    // Update user details
    const updateUser = useCallback((updatedData) => {

        setUser((currentUser) => {

            if (!currentUser) return null;

            const updatedUser = {
                ...currentUser,
                ...updatedData
            };

            localStorage.setItem(
                "user",
                JSON.stringify(updatedUser)
            );

            return updatedUser;
        });

    }, []);

    // Restore authentication state
    useEffect(() => {

        const restoreAuth = () => {

            try {
                const savedToken = localStorage.getItem("token");
                const savedUser = localStorage.getItem("user");

                if (!savedToken || !savedUser) {
                    logout();
                    return;
                }

                const parsedUser = JSON.parse(savedUser);

                if (!parsedUser || typeof parsedUser !== "object") {
                    logout();
                    return;
                }

                setToken(savedToken);
                setUser(parsedUser);

            } catch (error) {

                console.error("Authentication Restore Error:", error);

                logout();

            } finally {
                setLoading(false);
            }
        };

        restoreAuth();

    }, [logout]);

    // Context value
    const value = useMemo(() => ({
        user,
        token,
        loading,

        isAuthenticated: Boolean(user && token),

        role: user?.role?.toLowerCase() || null,

        login,
        register,
        logout,
        updateUser

    }), [
        user,
        token,
        loading,
        login,
        register,
        logout,
        updateUser
    ]);

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

// Custom Auth Hook
export const useAuth = () => {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
};

export default AuthContext;
