import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import dns from "dns";
import connectDB from "./configuration/database.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import adminRoutes from "./routes/AdminRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";

// Load environment variables
dotenv.config();

//dns fix for mongodb atlas issues
dns.setServers(["8.8.8.8", "1.1.1.1"]);

// Connect to the database
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;
app.use(express.json());
app.use(cors());

// Review routes
app.use("/api/reviews", reviewRoutes);

app.use("/api/admin", adminRoutes);

app.use("/api/projects", projectRoutes);

app.use("/api/admin/notifications", notificationRoutes);

app.get("/", (req, res) => {
  return res.send("Hello World");
});

app.listen(PORT, () => {
  console.log(
    `Server is up and running on ${process.env.NODE_ENV} mode on port ${PORT}`,
  );
});
