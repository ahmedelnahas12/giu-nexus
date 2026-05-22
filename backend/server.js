require('dotenv').config(); 
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorHandler");

const app = express();

// Middleware
app.use(cors({
  origin: "http://localhost:3000", 
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));
app.use(express.json());

// Database Connection
connectDB();

// Routes
app.use("/api/v1/auth", require("./routes/authRoutes"));
app.use("/api/v1/users", require("./routes/userRoutes"));
app.use("/api/v1/jobs", require("./routes/jobRoutes"));
app.use("/api/v1/applications", require("./routes/applicationRoutes"));
app.use("/api/v1/admin", require("./routes/adminRoutes"));
app.use("/api/v1/profile", require("./routes/profileRoutes"));

// Health Check
app.get("/", (req, res) => {
  res.json({ message: "GIU Nexus API running" });
});

// Error Handling Middleware
app.use(errorHandler);

// Server Start
const PORT = process.env.PORT || 5005; // Matches the 5005 you used in Postman
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});