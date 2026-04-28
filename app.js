// ============================================
// CODECRAFTHUB - LEARNING PLATFORM API
// A simple REST API for tracking courses
// ============================================

const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 5000;

const coursesFilePath = path.join(__dirname, "courses.json");

// ============================================
// MIDDLEWARE SETUP
// ============================================

app.use(express.json());

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// ============================================
// HELPER FUNCTIONS
// ============================================

const initializeCoursesFile = () => {
  if (!fs.existsSync(coursesFilePath)) {
    const initialData = { courses: [], nextId: 1 };
    fs.writeFileSync(coursesFilePath, JSON.stringify(initialData, null, 2));
    console.log("✅ courses.json created successfully");
  }
};

const readCoursesFromFile = () => {
  try {
    const data = fs.readFileSync(coursesFilePath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("❌ Error reading courses file:", error.message);
    return { courses: [], nextId: 1 };
  }
};

const writeCoursesToFile = (data) => {
  try {
    fs.writeFileSync(coursesFilePath, JSON.stringify(data, null, 2), "utf8");
    return true;
  } catch (error) {
    console.error("❌ Error writing to courses file:", error.message);
    return false;
  }
};

const isValidStatus = (status) => {
  const validStatuses = ["Not Started", "In Progress", "Completed"];
  return validStatuses.includes(status);
};

const isValidDate = (dateString) => {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;
  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date);
};

// ============================================
// API ENDPOINTS
// ============================================

// ROOT
app.get("/", (req, res) => {
  res.json({
    message: "🚀 Welcome to CodeCraftHub API",
    version: "1.0.0",
    endpoints: {
      "GET /api/courses": "Get all courses",
      "GET /api/courses/:id": "Get a specific course",
      "POST /api/courses": "Create a new course",
      "PUT /api/courses/:id": "Update a course",
      "DELETE /api/courses/:id": "Delete a course",
    },
  });
});

// GET all courses
app.get("/api/courses", (req, res) => {
  const data = readCoursesFromFile();
  res.json(data.courses);
});

// GET a specific course
app.get("/api/courses/:id", (req, res) => {
  const data = readCoursesFromFile();
  const course = data.courses.find((c) => c.id === parseInt(req.params.id));
  if (!course) return res.status(404).json({ error: "Course not found" });
  res.json(course);
});

// POST - create a new course
app.post("/api/courses", (req, res) => {
  const { name, description, target_date, status } = req.body;

  if (!name || !description || !target_date || !status)
    return res.status(400).json({ error: "All fields are required" });

  if (!isValidStatus(status))
    return res
      .status(400)
      .json({
        error: "Invalid status. Use: Not Started, In Progress, or Completed",
      });

  if (!isValidDate(target_date))
    return res
      .status(400)
      .json({ error: "Invalid date format. Use YYYY-MM-DD" });

  const data = readCoursesFromFile();
  const newCourse = {
    id: data.nextId++,
    name,
    description,
    target_date,
    status,
  };
  data.courses.push(newCourse);
  writeCoursesToFile(data);

  res.status(201).json(newCourse);
});

// PUT - update a course
app.put("/api/courses/:id", (req, res) => {
  const data = readCoursesFromFile();
  const index = data.courses.findIndex((c) => c.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Course not found" });

  const { status, target_date } = req.body;

  if (status && !isValidStatus(status))
    return res
      .status(400)
      .json({
        error: "Invalid status. Use: Not Started, In Progress, or Completed",
      });

  if (target_date && !isValidDate(target_date))
    return res
      .status(400)
      .json({ error: "Invalid date format. Use YYYY-MM-DD" });

  data.courses[index] = { ...data.courses[index], ...req.body };
  writeCoursesToFile(data);

  res.json(data.courses[index]);
});

// DELETE - remove a course
app.delete("/api/courses/:id", (req, res) => {
  const data = readCoursesFromFile();
  const index = data.courses.findIndex((c) => c.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ error: "Course not found" });

  const deleted = data.courses.splice(index, 1);
  writeCoursesToFile(data);

  res.json({ message: "Course deleted successfully", course: deleted[0] });
});

// ============================================
// START SERVER
// ============================================

initializeCoursesFile();

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
