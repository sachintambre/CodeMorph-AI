const { humanizeWithAI } = require("../services/aiService");
const CodeHistory = require("../models/CodeHistory");

const humanize = async (req, res, next) => {
  try {
    const { code, language, instructions = "" } = req.body;

    if (instructions.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Instructions cannot exceed 1,000 characters.",
      });
    }

    const humanizedCode = await humanizeWithAI(code, language, instructions);

    const history = await CodeHistory.create({
      user: req.user._id,
      title: `${language.toUpperCase()} Code Humanization`,
      language,
      originalCode: code,
      analyzedCode: humanizedCode,
      action: "humanize",
    });

    return res.status(200).json({
      success: true,
      message: "Code humanized successfully.",
      data: {
        originalCode: code,
        humanizedCode,
        historyId: history._id,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  humanize,
};
