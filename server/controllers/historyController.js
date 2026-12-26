const CodeHistory = require("../models/CodeHistory");

const getHistory = async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10),
    );

    const skip = (page - 1) * limit;

    const [history, total] = await Promise.all([
      CodeHistory.find({ user: req.user._id })
        .select("-originalCode -analyzedCode -analysis -humanization")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      CodeHistory.countDocuments({ user: req.user._id }),
    ]);

    return res.status(200).json({
      success: true,
      message: "History retrieved successfully.",
      data: {
        history,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalRecords: total,
          limit,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const range = req.query.range || "all";
    const allowedRanges = ["7days", "30days", "90days", "all"];

    if (!allowedRanges.includes(range)) {
      return res.status(400).json({
        success: false,
        message: "Invalid date range. Use 7days, 30days, 90days, or all.",
      });
    }

    const dateFilter = {};

    if (range !== "all") {
      const days = Number.parseInt(range, 10);
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      dateFilter.createdAt = { $gte: startDate };
    }

    const matchQuery = {
      user: req.user._id,
      ...dateFilter,
    };

    const [
      totalRecords,
      analysisCount,
      humanizationCount,
      recentActivity,
      languageStats,
      dailyActivity,
      astRecords,
    ] = await Promise.all([
      CodeHistory.countDocuments(matchQuery),
      CodeHistory.countDocuments({
        ...matchQuery,
        action: "analyze",
      }),
      CodeHistory.countDocuments({
        ...matchQuery,
        action: "humanize",
      }),
      CodeHistory.find(matchQuery)
        .select("title language action createdAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      CodeHistory.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: "$language",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
      CodeHistory.aggregate([
        { $match: matchQuery },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: "Asia/Kolkata",
              },
            },
            analysisCount: {
              $sum: {
                $cond: [{ $eq: ["$action", "analyze"] }, 1, 0],
              },
            },
            humanizationCount: {
              $sum: {
                $cond: [{ $eq: ["$action", "humanize"] }, 1, 0],
              },
            },
            totalCount: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
        {
          $project: {
            _id: 0,
            date: "$_id",
            analysisCount: 1,
            humanizationCount: 1,
            totalCount: 1,
          },
        },
      ]),
      CodeHistory.find({
        ...matchQuery,
        "analysis.static.ast.parser": "Babel AST",
      })
        .select("title language analysis.static.ast.functions")
        .lean(),
    ]);

    const functionDetails = astRecords.flatMap((record) => {
      const functions = record.analysis?.static?.ast?.functions;

      if (!Array.isArray(functions)) {
        return [];
      }

      return functions.map((fn) => ({
        name: fn.name || "Anonymous function",
        type: fn.type || "Function",
        complexity: Number(fn.complexity) || 1,
        complexityLevel: fn.complexityLevel || "Low",
        parameterCount: Number(fn.parameterCount) || 0,
        decisionPoints: Number(fn.decisionPoints) || 0,
        language: record.language,
        recordTitle: record.title,
      }));
    });

    const totalFunctions = functionDetails.length;

    const totalComplexity = functionDetails.reduce(
      (sum, fn) => sum + fn.complexity,
      0,
    );

    const averageComplexity = totalFunctions
      ? Number((totalComplexity / totalFunctions).toFixed(2))
      : 0;

    const maximumComplexity = totalFunctions
      ? Math.max(...functionDetails.map((fn) => fn.complexity))
      : 0;

    const mostComplexFunction = totalFunctions
      ? functionDetails.reduce((highest, current) =>
          current.complexity > highest.complexity ? current : highest,
        )
      : null;

    const complexityDistribution = {
      low: functionDetails.filter(
        (fn) => fn.complexityLevel.toLowerCase() === "low",
      ).length,
      moderate: functionDetails.filter(
        (fn) => fn.complexityLevel.toLowerCase() === "moderate",
      ).length,
      high: functionDetails.filter(
        (fn) => fn.complexityLevel.toLowerCase() === "high",
      ).length,
    };

    const functionComplexity = functionDetails
      .sort((a, b) => b.complexity - a.complexity)
      .slice(0, 10);

    return res.status(200).json({
      success: true,
      message: "Dashboard statistics retrieved successfully.",
      data: {
        range,
        totalRecords,
        analysisCount,
        humanizationCount,
        recentActivity,
        languageStats,
        dailyActivity,
        astInsights: {
          analyzedRecords: astRecords.length,
          totalFunctions,
          averageComplexity,
          maximumComplexity,
          mostComplexFunction,
          complexityDistribution,
          functionComplexity,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

const getHistoryById = async (req, res, next) => {
  try {
    const history = await CodeHistory.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!history) {
      return res.status(404).json({
        success: false,
        message: "History record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "History record retrieved successfully.",
      data: {
        history,
      },
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid history ID.",
      });
    }

    next(error);
  }
};

const deleteHistory = async (req, res, next) => {
  try {
    const history = await CodeHistory.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!history) {
      return res.status(404).json({
        success: false,
        message: "History record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "History record deleted successfully.",
    });
  } catch (error) {
    if (error.name === "CastError") {
      return res.status(400).json({
        success: false,
        message: "Invalid history ID.",
      });
    }

    next(error);
  }
};

module.exports = {
  getHistory,
  getDashboardStats,
  getHistoryById,
  deleteHistory,
};
