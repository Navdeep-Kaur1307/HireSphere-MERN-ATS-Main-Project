
import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";
import { SOCKET_URL } from "../config/config";

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
    const { token, isAuthenticated } = useAuth();

    const [socket, setSocket] = useState(null);
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        if (!isAuthenticated || !token) {
            setSocket(null);
            setConnected(false);
            return;
        }

        const socketInstance = io(SOCKET_URL, {
            auth: {
                token
            },
            transports: ["websocket", "polling"],
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 2000
        });

        socketInstance.on("connect", () => {
            console.log(
                "HireSphere Socket Connected:",
                socketInstance.id
            );

            setConnected(true);
        });

        socketInstance.on("disconnect", (reason) => {
            console.log(
                "HireSphere Socket Disconnected:",
                reason
            );

            setConnected(false);
        });

        socketInstance.on("connect_error", (error) => {
            console.error(
                "Socket Connection Error:",
                error.message
            );

            setConnected(false);
        });

        setSocket(socketInstance);

        return () => {
            socketInstance.removeAllListeners();
            socketInstance.disconnect();
        };

    }, [token, isAuthenticated]);

    return (
        <SocketContext.Provider
            value={{ socket, connected }}
        >
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = () => {
    const context = useContext(SocketContext);

    if (!context) {
        throw new Error(
            "useSocket must be used inside SocketProvider"
        );
    }

    return context;
};

export default SocketContext;
