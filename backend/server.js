
require("dotenv").config();

const express = require("express");
const http = require("http");
const cors = require("cors");

const connectDB = require("./config/db");
const configureSocket = require("./config/socket");

// Routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const jobRoutes = require("./routes/jobRoutes");
const applicationRoutes = require("./routes/applicationRoutes");
const companyRoutes = require("./routes/companyRoutes");
const interviewRoutes = require("./routes/interviewRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const evaluationRoutes = require("./routes/evaluationRoutes");
const adminRoutes = require("./routes/adminRoutes");
const recruiterRoutes = require("./routes/recruiterRoutes");

// Error Middleware
const {
    notFound,
    errorHandler
} = require("./middleware/errorMiddleware");

const app = express();
const server = http.createServer(app);

const FRONTEND_URL =
    process.env.FRONTEND_URL || "http://localhost:5173";

const PORT = process.env.PORT || 5000;

// CORS Configuration
app.use(cors({
    origin: FRONTEND_URL,
    methods: [
        "GET",
        "POST",
        "PUT",
        "PATCH",
        "DELETE",
        "OPTIONS"
    ],
    credentials: true
}));

// Body Parsing Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Socket.IO Configuration
const io = configureSocket(server);

// Make Socket.IO accessible in controllers
app.set("io", io);

// Health Check API
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "HireSphere API is running"
    });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/companies", companyRoutes);
app.use("/api/interviews", interviewRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/evaluations", evaluationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/recruiter", recruiterRoutes);

// Error Handling Middleware
app.use(notFound);
app.use(errorHandler);

// Start Server
const startServer = async () => {
    try {
        await connectDB();

        server.listen(PORT, () => {
            console.log(
                `HireSphere server running on http://localhost:${PORT}`
            );
            console.log(
                `Frontend connected through: ${FRONTEND_URL}`
            );
            console.log("Socket.IO initialized successfully");
        });

    } catch (error) {
        console.error(
            "Server startup failed:",
            error.message
        );

        process.exit(1);
    }
};

startServer();
