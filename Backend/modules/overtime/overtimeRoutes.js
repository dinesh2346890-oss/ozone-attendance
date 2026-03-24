const express = require("express");
const overtimeController = require("./overtimeController");

const router = express.Router();

// Get all overtime requests (admin) or specific employee requests
router.get("/", overtimeController);

// Submit new overtime request (employee)
router.post("/", overtimeController);

// Update overtime request (admin approve/reject)
router.put("/", overtimeController);

module.exports = router;
