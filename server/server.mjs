import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

import taskRoutes from "./routes/taskRoutes.mjs";
import imageRoutes from "./routes/imageRoutes.mjs";
import islandsRoutes from "./routes/islandsRoutes.mjs";
import audioRoutes from "./routes/audioRoutes.mjs";
import authRoutes from "./routes/authRoutes.mjs";
import { protectWrites } from "./auth.mjs";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());
// Admin sign-in (auth.mjs). Every route below can be read by anyone (the
// map reads the islands), but creating, changing, deleting or uploading
// needs a signed-in admin (Dec 7). Original: every route was open.
app.use("/api/auth", authRoutes);
app.use("/api/tasks", protectWrites, taskRoutes);
app.use("/api/images", protectWrites, imageRoutes);
app.use("/api/image", protectWrites, imageRoutes);
app.use("/api/islands", protectWrites, islandsRoutes)
app.use("/api/audio", protectWrites, audioRoutes)



mongoose.connect(process.env.MONGODB_URI).then(() => {
		console.log("Connected to MongoDB");
    	app.listen(PORT, () => {console.log(`Backend running at http://localhost:${PORT}`);});
  	}).catch((error) => {
    	console.error("MongoDB connection failed:", error);
	});

// Original: an unused requireAdmin(req, res, next) stub that checked
// req.user?.isAdmin; the real check is requireAdmin in auth.mjs.
