// backend/app.mjs  ←  YE PURA CODE LAGA DO (TUMHARA ORIGINAL + SOCKET FIX)
import connectDB from "./config/db.mjs";
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { Server } from "socket.io";
import http from "http";

import userRoutes from "./routes/userRoutes.mjs";
import propertyRoutes from "./routes/PropertyRoutes.mjs";
import uploadRoutes from './routes/upload.mjs';
import inquiryRoutes from './routes/inquiryRoutes.mjs';
import dashboardRoutes from './routes/sellerDashboardRoutes.mjs';
import contactRoutes from './routes/contactRoutes.mjs';
import buyerRoutes from './routes/buyerRoutes.mjs';
import agentRoutes from './routes/agent/agentRoutes.mjs';
import profileRoutes from './routes/profileRoutes.mjs';
dotenv.config();
connectDB();

const app = express();

// MIDDLEWARES
app.use(cors({
  origin: "http://localhost:8080",
  credentials: true
}));
app.use(express.json());

// ROUTES — SAB PEHLE JAISE HI
app.use("/api/auth", userRoutes);
app.use("/api/properties", propertyRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/buyer', buyerRoutes);
app.use('/api/agent', agentRoutes);
app.use('/api/profile', profileRoutes);



// SOCKET.IO — SAFE TAREEKE SE
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:8080",
    methods: ["GET", "POST"],
    credentials: true
  }
});

global.io = io;

io.on("connection", (socket) => {
  console.log("Client connected →", socket.id);
  
  socket.on("register-agent", (userId) => {
    socket.join(`agent_${userId}`);
    console.log(`Agent ${userId} joined room`);
  });

  socket.on("disconnect", () => console.log("Client disconnected"));
});

// SERVER START — YE LINE PEHLE JAISE HI RAKHO
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server + Socket.io running on port ${PORT}`);
});

console.log("Loaded URI:", process.env.MONGO_URI);