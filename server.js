const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config(); // ✅ load env

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// ✅ MongoDB Atlas Connection
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("✅ MongoDB Atlas Connected"))
.catch(err => console.log("❌ Connection Error:", err));

// Routes
const taskRoutes = require("./routes/tasks");
app.use("/tasks", taskRoutes);

// Root route
app.get("/", (req, res) => {
  res.send("🚀 TaskBro API Running");
});

// ✅ PORT FIX FOR RENDER
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`🔥 Server running on http://localhost:${PORT}`);
});