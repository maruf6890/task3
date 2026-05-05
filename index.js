const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());


let tasks = [
  {
    id: uuidv4(),
    title: "Set up Node.js environment",
    description:
      "Install Node.js, npm, and configure the development environment.",
    status: "Completed",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: uuidv4(),
    title: "Build Task Manager API",
    description:
      "Implement RESTful CRUD routes using Express.js with in-memory storage.",
    status: "In Progress",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: uuidv4(),
    title: "Write unit tests",
    description: "Test all API endpoints with Jest or Mocha.",
    status: "To Do",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];


const VALID_STATUSES = ["To Do", "In Progress", "Completed"];

function validateTask(body, requireAll = true) {
  const errors = [];

  if (requireAll && !body.title?.trim()) {
    errors.push("Title is required.");
  }

  if (body.title !== undefined && !body.title.trim()) {
    errors.push("Title cannot be empty.");
  }

  if (body.status !== undefined && !VALID_STATUSES.includes(body.status)) {
    errors.push(`Status must be one of: ${VALID_STATUSES.join(", ")}`);
  }

  return errors;
}




app.get("/api/tasks", (req, res) => {
  let result = [...tasks];

  if (req.query.search) {
    const q = req.query.search.toLowerCase();
    result = result.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q),
    );
  }

  if (req.query.status) {
    result = result.filter((t) => t.status === req.query.status);
  }

  if (req.query.sort) {
    const desc = req.query.sort.startsWith("-");
    const field = desc ? req.query.sort.slice(1) : req.query.sort;

    result.sort((a, b) => {
      const av = a[field] ?? "";
      const bv = b[field] ?? "";

      if (av < bv) return desc ? 1 : -1;
      if (av > bv) return desc ? -1 : 1;
      return 0;
    });
  }

  res.json({ success: true, count: result.length, tasks: result });
});


app.get("/api/tasks/:id", (req, res) => {
  const task = tasks.find((t) => t.id === req.params.id);

  if (!task) {
    return res.status(404).json({
      success: false,
      message: "Task not found",
    });
  }

  res.json({ success: true, task });
});


app.post("/api/tasks", (req, res) => {
  const errors = validateTask(req.body, true);

  if (errors.length) {
    return res.status(400).json({ success: false, errors });
  }

  const task = {
    id: uuidv4(),
    title: req.body.title.trim(),
    description: req.body.description?.trim() || "",
    status: req.body.status || "To Do",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  tasks.push(task);

  res.status(201).json({ success: true, task });
});


app.put("/api/tasks/:id", (req, res) => {
  const idx = tasks.findIndex((t) => t.id === req.params.id);

  if (idx === -1) {
    return res.status(404).json({ success: false, message: "Task not found" });
  }

  const errors = validateTask(req.body, true);
  if (errors.length) {
    return res.status(400).json({ success: false, errors });
  }

  tasks[idx] = {
    ...tasks[idx],
    title: req.body.title.trim(),
    description: req.body.description?.trim() || "",
    status: req.body.status,
    updatedAt: new Date().toISOString(),
  };

  res.json({ success: true, task: tasks[idx] });
});


app.patch("/api/tasks/:id", (req, res) => {
  const idx = tasks.findIndex((t) => t.id === req.params.id);

  if (idx === -1) {
    return res.status(404).json({ success: false, message: "Task not found" });
  }

  const errors = validateTask(req.body, false);
  if (errors.length) {
    return res.status(400).json({ success: false, errors });
  }

  if (req.body.title !== undefined) tasks[idx].title = req.body.title.trim();

  if (req.body.description !== undefined)
    tasks[idx].description = req.body.description.trim();

  if (req.body.status !== undefined) tasks[idx].status = req.body.status;

  tasks[idx].updatedAt = new Date().toISOString();

  res.json({ success: true, task: tasks[idx] });
});

// DELETE one
app.delete("/api/tasks/:id", (req, res) => {
  const idx = tasks.findIndex((t) => t.id === req.params.id);

  if (idx === -1) {
    return res.status(404).json({ success: false, message: "Task not found" });
  }

  const deleted = tasks.splice(idx, 1)[0];

  res.json({ success: true, message: "Task deleted", task: deleted });
});

// DELETE completed
app.delete("/api/tasks", (req, res) => {
  const before = tasks.length;

  tasks = tasks.filter((t) => t.status !== "Completed");

  res.json({
    success: true,
    message: `Deleted ${before - tasks.length} completed tasks`,
  });
});

// STATS
app.get("/api/stats", (req, res) => {
  res.json({
    success: true,
    stats: {
      total: tasks.length,
      todo: tasks.filter((t) => t.status === "To Do").length,
      inProgress: tasks.filter((t) => t.status === "In Progress").length,
      completed: tasks.filter((t) => t.status === "Completed").length,
    },
  });
});


app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    message: "API route not found",
  });
});


app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});


app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});


app.listen(PORT, () => {
  console.log(`\ API running at http://localhost:${PORT}`);
});
