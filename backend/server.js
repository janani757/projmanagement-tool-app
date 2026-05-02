require('dotenv').config();

/* ================= IMPORTS ================= */
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

/* ================= APP ================= */
const app = express();

/* ✅ FIXED FOR DEPLOYMENT */
app.use(cors({
  origin: "*"
}));

app.use(express.json());

/* ================= DB ================= */
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => {
    console.error("❌ DB Error:", err.message);
    process.exit(1);
  });

/* ================= MODELS ================= */
const User = mongoose.model("User", new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true }
}));

const Task = mongoose.model("Task", new mongoose.Schema({
  title: String,
  dueDate: String,
  assignedTo: String,
  assignedBy: String,
  status: { type: String, default: "To Do" },
  comments: [{ text: String }]
}));

/* ================= AUTH ================= */

/* ✅ FIX: env safe secret */
const SECRET = process.env.JWT_SECRET || "taskflow_secret_key";

/* ================= REGISTER ================= */
app.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.json({ success: false, message: "Enter username & password" });
    }

    const existing = await User.findOne({ username });
    if (existing) {
      return res.json({ success: false, message: "User already exists" });
    }

    const hash = await bcrypt.hash(password, 10);

    await User.create({ username, password: hash });

    res.json({ success: true, message: "Registered successfully" });

  } catch (err) {
    console.error(err);
    res.json({ success: false, message: "Server error" });
  }
});

/* ================= LOGIN ================= */
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.json({ success: false, message: "Enter credentials" });
    }

    const user = await User.findOne({ username });

    if (!user) {
      return res.json({ success: false, message: "User not found" });
    }

    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.json({ success: false, message: "Wrong password" });
    }

    const token = jwt.sign({ id: user._id }, SECRET, { expiresIn: "1d" });

    res.json({ success: true, token });

  } catch (err) {
    console.error("LOGIN ERROR:", err);
    res.json({ success: false, message: "Server error" });
  }
});

/* ================= TASKS ================= */

app.post("/tasks", async (req, res) => {
  try {
    const task = await Task.create(req.body);
    res.json(task);
  } catch (err) {
    res.json({ error: "Failed to create task" });
  }
});

app.get("/tasks", async (req, res) => {
  const tasks = await Task.find();
  res.json(tasks);
});

app.put("/tasks/:id", async (req, res) => {
  const task = await Task.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json(task);
});

app.delete("/tasks/:id", async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json({ message: "Deleted" });
});

/* ================= STATUS UPDATE ================= */
app.put("/tasks/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    const task = await Task.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    res.json(task);
  } catch {
    res.json({ message: "Status update failed" });
  }
});

/* ================= COMMENTS ================= */
app.post("/tasks/:id/comment", async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) return res.json({ message: "Task not found" });

    task.comments.push({ text: req.body.text });
    await task.save();

    res.json(task);
  } catch {
    res.json({ message: "Comment failed" });
  }
});

/* ================= REPORT ================= */
app.get("/report", async (req, res) => {
  const tasks = await Task.find();

  res.json({
    total: tasks.length,
    todo: tasks.filter(t => t.status === "To Do").length,
    inprogress: tasks.filter(t => t.status === "In Progress").length,
    done: tasks.filter(t => t.status === "Done").length
  });
});

/* ================= OVERDUE ================= */
app.get("/overdue", async (req, res) => {
  const tasks = await Task.find();

  const overdue = tasks.filter(t =>
    t.dueDate &&
    new Date(t.dueDate) < new Date() &&
    t.status !== "Done"
  );

  res.json({
    count: overdue.length,
    tasks: overdue
  });
});

/* ================= BREAKDOWN ================= */
app.get("/tasks/:id/breakdown", async (req, res) => {
  try {
    const t = await Task.findById(req.params.id);

    if (!t) return res.json({ message: "Task not found" });

    const overdue =
      t.dueDate &&
      new Date(t.dueDate) < new Date() &&
      t.status !== "Done";

    let suggestion = "Start step-by-step";

    if (!t.assignedTo) suggestion = "Assign this task";
    else if (!t.dueDate) suggestion = "Add a due date";
    else if (overdue) suggestion = "⚠ Complete immediately";
    else suggestion = "Finish before deadline";

    res.json({
      title: t.title,
      status: t.status,
      assignedTo: t.assignedTo,
      assignedBy: t.assignedBy,
      dueDate: t.dueDate,
      comments: t.comments.length,
      overdue,
      suggestion
    });

  } catch (err) {
    res.json({ message: "Breakdown error" });
  }
});

/* ================= SERVER ================= */
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("🚀 Server running on port " + PORT);
});