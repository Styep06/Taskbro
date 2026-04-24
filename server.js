const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// MongoDB Atlas Connection
mongoose.connect("mongodb+srv://admin:admin@shopdb-project.qrwcugn.mongodb.net/taskManagerDB?retryWrites=true&w=majority")
.then(() => console.log("✅ MongoDB Atlas Connected"))
.catch(err => console.log("❌ Connection Error:", err));

// Routes
const taskRoutes = require("./routes/tasks");
app.use("/tasks", taskRoutes);

// Root route
app.get("/", (req, res) => {
  res.send("🚀 Smart Task Manager Running");
});

// Start server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`🔥 Server running on http://localhost:${PORT}`);
});