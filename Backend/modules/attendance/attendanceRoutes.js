const express = require("express");
const attendanceController = require("./attendanceController");

const router = express.Router();

// Get attendance records
router.get("/records", attendanceController);

// Save attendance records
router.post("/records", attendanceController);

module.exports = router;
