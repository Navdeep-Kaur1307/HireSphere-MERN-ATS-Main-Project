
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/userModel");

const configureSocket = (server) => {

    const io = new Server(server, {
        cors: {
            origin: process.env.FRONTEND_URL || "http://localhost:5173",
            methods: ["GET", "POST"],
            credentials: true
        }
    });

    // Authenticate socket connections
    io.use(async (socket, next) => {
        try {

            const token = socket.handshake.auth?.token;

            if (!token) {
                return next(new Error("Authentication token required"));
            }

            if (!process.env.JWT_SECRET) {
                throw new Error("JWT_SECRET is missing");
            }

            // Verify JWT token
            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            // Find user in database
            const user = await User.findById(decoded.id)
                .select("_id name email role isActive");

            if (!user) {
                return next(new Error("User not found"));
            }

            // Reject explicitly inactive users
            if (user.isActive === false) {
                return next(new Error("User account is inactive"));
            }

            socket.user = user;

            next();

        } catch (error) {

            console.error(
                "Socket Authentication Error:",
                error.message
            );

            next(new Error(error.message));
        }
    });

    // Handle authenticated connection
    io.on("connection", (socket) => {

        const userId = socket.user._id.toString();

        socket.join(userId);

        console.log(
            `HireSphere Socket Connected: ${socket.user.name}`
        );

        socket.on("disconnect", (reason) => {
            console.log(
                `HireSphere Socket Disconnected: ${reason}`
            );
        });

    });

    return io;
};

module.exports = configureSocket;
