import { createContext, useEffect, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { io } from "socket.io-client";

const backendUrl = import.meta.env.VITE_BACKEND_URL;
const savedToken = localStorage.getItem("token");
if (savedToken) {
    axios.defaults.headers.common["Authorization"] = `Bearer ${savedToken}`;
}
axios.defaults.baseURL = backendUrl;

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [authUser, setAuthUser] = useState(null);
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [socket, setSocket] = useState(null);

    // ⭐ NEW — LOADING STATE
    const [loading, setLoading] = useState(true);

    // ------------------------------
    // CHECK AUTH
    // ------------------------------
    const checkAuth = async () => {
        try {
            const { data } = await axios.get("/api/auth/check");

            if (data.success) {
                setAuthUser(data.user);
                connectSocket(data.user);
            }
        } catch (error) {
            console.error(error);
            setAuthUser(null);
        } finally {
            // ⭐ FINALLY — STOP LOADING AFTER CHECKING
            setLoading(false);
        }
    };

    // ------------------------------
    // LOGIN
    // ------------------------------
    const login = async (state, credentials) => {
        try {
            const { data } = await axios.post(`/api/auth/${state}`, credentials);

            if (!data.success) {
                return toast.error(data.message);
            }

            localStorage.setItem("token", data.token);
            setToken(data.token);

            axios.defaults.headers.common["Authorization"] = `Bearer ${data.token}`;

            setAuthUser(data.user);
            connectSocket(data.user);

            toast.success(data.message);
        } catch (error) {
            console.error(error);
            toast.error("Login failed");
        }
    };

    // ------------------------------
    // LOGOUT
    // ------------------------------
    const logout = () => {
        localStorage.removeItem("token");
        delete axios.defaults.headers.common["Authorization"];

        setToken(null);
        setAuthUser(null);
        setOnlineUsers([]);

        if (socket) {
            socket.disconnect();
            setSocket(null);
        }

        toast.success("Logged out successfully");
    };

    // ------------------------------
    // UPDATE PROFILE
    // ------------------------------
    const updateProfile = async (body) => {
        try {
            const { data } = await axios.put("/api/auth/update-profile", body);

            if (data.success) {
                setAuthUser(data.user);
                toast.success("Profile updated successfully");
            }
        } catch (error) {
            console.error(error);
            toast.error("Profile update failed");
        }
    };

    // ------------------------------
    // SOCKET CONNECT
    // ------------------------------
    const connectSocket = (userData) => {
        if (!userData) return;
        if (socket && socket.connected) return;

        const token = localStorage.getItem("token");
        if (!token) return;

        const newSocket = io(backendUrl, {
            auth: { token: `Bearer ${token}` },
            transports: ["websocket"],
        });

        newSocket.on("connect_error", (err) => {
            console.error("Socket connection error:", err.message);
        });

        newSocket.on("getOnlineUsers", (users) => {
            setOnlineUsers(users);
        });

        setSocket(newSocket);
    };

    // ------------------------------
    // RUN ON TOKEN CHANGE
    // ------------------------------
    useEffect(() => {
        if (token) {
            axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
            checkAuth();
        } else {
            setLoading(false); // ⭐ No token = stop loading
        }
    }, [token]);

    const value = {
        axios,
        authUser,
        loading,      // ⭐ PROVIDE LOADING
        onlineUsers,
        socket,
        login,
        logout,
        updateProfile,
    };

    return (
        <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
    );
};
