const express = require("express");
const { humanize } = require("../controllers/humanizerController");
const { protect } = require("../middleware/authMiddleware");
const { validateCodeRequest } = require("../validators/codeValidator");

const router = express.Router();

router.post("/", protect, validateCodeRequest, humanize);

module.exports = router;
