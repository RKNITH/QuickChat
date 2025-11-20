import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import http from "http";
import userRouter from "./routes/user.route.js";
import messageRouter from "./routes/message.route.js";
import connectCloudinary from "./config/cloudinary.js";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";

dotenv.config();

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

// ------------------------------
// SOCKET.IO INITIALIZATION
// ------------------------------
export const io = new Server(server, {
    cors: { origin: "*" },
});

// Store userId => socketId
export const userSocketMap = {}; // { userId: socketId }

// ------------------------------
// SOCKET.IO AUTHENTICATION
// ------------------------------
io.on("connection", (socket) => {
    // Get token from socket handshake auth
    const rawToken = socket.handshake.auth?.token;

    if (!rawToken) {
        console.log("Socket connection rejected: No token");
        return socket.disconnect();
    }

    const token = rawToken.split(" ")[1];
    let userId = null;

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        userId = decoded.userId;
    } catch (error) {
        console.log("Socket authentication failed:", error.message);
        return socket.disconnect();
    }

    console.log("User Connected:", userId);

    // Save socketId for user
    userSocketMap[userId] = socket.id;

    // Send list of online users to all clients
    io.emit("getOnlineUsers", Object.keys(userSocketMap));

    // Handle disconnection
    socket.on("disconnect", () => {
        console.log("User Disconnected:", userId);
        delete userSocketMap[userId];
        io.emit("getOnlineUsers", Object.keys(userSocketMap));
    });
});

// ------------------------------
// MIDDLEWARES
// ------------------------------
app.use(cors());
app.use(express.json({ limit: "4mb" }));

// ------------------------------
// DATABASE + CLOUDINARY
// ------------------------------
await connectDB();
await connectCloudinary();

// ------------------------------
// ROUTES
// ------------------------------
app.get("/", (req, res) => {
    res.send("Backend working successfully 🚀");
});

app.use("/api/auth", userRouter);
app.use("/api/messages", messageRouter);

// ------------------------------
// START SERVER
// ------------------------------
if (process.env.NODE_ENV !== "production") {
    server.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

export default server;
