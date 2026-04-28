// ============================================
// CODECRAFTHUB - LEARNING PLATFORM API
// A simple REST API for tracking courses
// ============================================

// Import required modules
const express = require("express");
const fs = require("fs");
const path = require("path");

// Initialize Express application
const app = express();
const PORT = 5000;

// Path to our JSON data file
const coursesFilePath = path.join(__dirname, "courses.json");

// ============================================
// MIDDLEWARE SETUP
// ============================================

// Parse incoming JSON requests (required for POST/PUT)
app.use(express.json());

// Custom middleware to log all requests (helpful for debugging)
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Initialize courses.json file if it doesn't exist
 * This creates an empty structure with an array and counter
 */
const initializeCoursesFile = () => {
  if (!fs.existsSync(coursesFilePath)) {
    const initialData = {
      courses: [],
      nextId: 1,
    };
    fs.writeFileSync(coursesFilePath, JSON.stringify(initialData, null, 2));
    console.log("✅ courses.json created successfully");
  }
};

/**
 * Read courses from JSON file
 * @returns {Object} Object containing courses array and nextId
 */
const readCoursesFromFile = () => {
  try {
    const data = fs.readFileSync(coursesFilePath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    console.error("❌ Error reading courses file:", error.message);
    // Return default structure if read fails
    return { courses: [], nextId: 1 };
  }
};

/**
 * Write courses to JSON file
 * @param {Object} data - Data object to write to file
 * @returns {boolean} Success status
 */
const writeCoursesToFile = (data) => {
  try {
    fs.writeFileSync(coursesFilePath, JSON.stringify(data, null, 2), "utf8");
    return true;
  } catch (error) {
    console.error("❌ Error writing to courses file:", error.message);
    return false;
  }
};

/**
 * Validate course status
 * @param {string} status - Status to validate
 * @returns {boolean} Whether status is valid
 */
const isValidStatus = (status) => {
  const validStatuses = ["Not Started", "In Progress", "Completed"];
  return validStatuses.includes(status);
};

/**
 * Validate date format (YYYY-MM-DD)
 * @param {string} dateString - Date string to validate
 * @returns {boolean} Whether date format is valid
 */
const isValidDate = (dateString) => {
  const regex = /^\d{4}-\d{2}-\d{2}$/;
  if (!regex.test(dateString)) return false;

  const date = new Date(dateString);
  return date instanceof Date && !isNaN(date);
};

// ============================================
// API ENDPOINTS
// ============================================

/**
 * ROOT ENDPOINT
 * GET /
 * Welcome message and API documentation
 */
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

initializeCoursesFile();

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
