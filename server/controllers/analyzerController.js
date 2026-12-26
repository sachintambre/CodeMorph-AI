const analyzeCode = require("../services/codeAnalysisService");
const analyzeJavaScriptAST = require("../services/astAnalysisService");
const { analyzeWithAI } = require("../services/aiService");
const CodeHistory = require("../models/CodeHistory");

const analyze = async (req, res, next) => {
  try {
    const { code, language } = req.body;

    const staticAnalysis = analyzeCode(code, language);

    let astAnalysis = null;

    if (
      ["javascript", "js", "jsx", "typescript", "ts", "tsx"].includes(
        language.toLowerCase(),
      )
    ) {
      try {
        astAnalysis = analyzeJavaScriptAST(code);
      } catch (error) {
        astAnalysis = {
          available: false,
          message: "AST analysis could not parse this code.",
          error: error.message,
        };
      }
    }

    const completeStaticAnalysis = {
      ...staticAnalysis,
      ast: astAnalysis,
    };

    let aiAnalysis;

    try {
      aiAnalysis = await analyzeWithAI(code, language);
    } catch (error) {
      if (
        error.code === "AI_QUOTA_EXCEEDED" ||
        error.code === "AI_SERVICE_UNAVAILABLE"
      ) {
        aiAnalysis = {
          available: false,
          message:
            "AI analysis is currently unavailable. Static analysis was completed successfully.",
        };
      } else {
        throw error;
      }
    }

    const history = await CodeHistory.create({
      user: req.user._id,
      title: `${language.toUpperCase()} Code Analysis`,
      language,
      originalCode: code,
      analysis: {
        static: completeStaticAnalysis,
        ai: aiAnalysis,
      },
      action: "analyze",
    });

    return res.status(200).json({
      success: true,
      message: "Code analysis completed successfully.",
      data: {
        analysis: {
          static: completeStaticAnalysis,
          ai: aiAnalysis,
        },
        historyId: history._id,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  analyze,
};
