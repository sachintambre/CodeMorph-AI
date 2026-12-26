const express = require("express");
const { analyze } = require("../controllers/analyzerController");
const { protect } = require("../middleware/authMiddleware");
const { validateCodeRequest } = require("../validators/codeValidator");

const router = express.Router();

router.post("/", protect, validateCodeRequest, analyze);

module.exports = router;
