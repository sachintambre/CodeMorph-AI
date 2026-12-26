const analyzeCode = (code, language) => {
  const lines = code.split("\n");
  const trimmedCode = code.trim();
  const nonEmptyLines = lines.filter((line) => line.trim().length > 0);

  const lineCount = lines.length;
  const characterCount = code.length;

  const averageLineLength = nonEmptyLines.length
    ? Math.round(
        nonEmptyLines.reduce((total, line) => total + line.length, 0) /
          nonEmptyLines.length,
      )
    : 0;

  const signals = [];
  const recommendations = [];

  const addSignal = (signal, recommendation) => {
    if (!signals.includes(signal)) {
      signals.push(signal);
      recommendations.push(recommendation);
    }
  };

  const patterns = [
    {
      pattern: /console\.(?:log|warn|error|debug|info)\s*\(/g,
      label: "Console logging",
      recommendation:
        "Replace unnecessary console statements with a structured logging solution.",
    },
    {
      pattern: /\bdebugger\s*;?/g,
      label: "Debugger statements",
      recommendation: "Remove debugger statements before production.",
    },
    {
      pattern: /\b(?:TODO|FIXME|HACK|XXX)\b/g,
      label: "Unfinished code markers",
      recommendation:
        "Review unfinished implementation markers and resolve outstanding tasks.",
    },
    {
      pattern: /\bvar\s+/g,
      label: "Legacy variable declarations",
      recommendation: "Prefer const or let over var in modern JavaScript.",
    },
    {
      pattern: /catch\s*\([^)]*\)\s*\{\s*\}/g,
      label: "Empty error handlers",
      recommendation: "Handle caught errors instead of silently ignoring them.",
    },
  ];

  patterns.forEach(({ pattern, label, recommendation }) => {
    pattern.lastIndex = 0;

    if (pattern.test(code)) {
      addSignal(label, recommendation);
    }
  });

  if (averageLineLength > 100) {
    addSignal(
      "Long lines",
      "Break long lines into smaller, readable sections.",
    );
  }

  const functionMatches =
    code.match(
      /\bfunction\s+\w+|\b(?:const|let|var)\s+\w+\s*=\s*(?:async\s*)?\([^)]*\)\s*=>|\b(?:const|let|var)\s+\w+\s*=\s*(?:async\s*)?\w+\s*=>/g,
    ) || [];

  const functionCount = functionMatches.length;

  const classCount = (code.match(/\bclass\s+\w+/g) || []).length;

  const conditionalCount = (
    code.match(/\b(?:if|else\s+if|for|while|case|catch)\b|&&|\|\|/g) || []
  ).length;

  const loopCount = (code.match(/\b(?:for|while|do)\b/g) || []).length;

  const nestingDepth = (() => {
    let depth = 0;
    let maximumDepth = 0;
    let inSingleQuote = false;
    let inDoubleQuote = false;
    let inTemplate = false;
    let escaped = false;

    for (const character of code) {
      if (escaped) {
        escaped = false;
        continue;
      }

      if (character === "\\") {
        escaped = true;
        continue;
      }

      if (!inDoubleQuote && !inTemplate && character === "'") {
        inSingleQuote = !inSingleQuote;
        continue;
      }

      if (!inSingleQuote && !inTemplate && character === '"') {
        inDoubleQuote = !inDoubleQuote;
        continue;
      }

      if (!inSingleQuote && !inDoubleQuote && character === "`") {
        inTemplate = !inTemplate;
        continue;
      }

      if (inSingleQuote || inDoubleQuote || inTemplate) {
        continue;
      }

      if (character === "{" || character === "(" || character === "[") {
        depth += 1;
        maximumDepth = Math.max(maximumDepth, depth);
      }

      if (character === "}" || character === ")" || character === "]") {
        depth = Math.max(0, depth - 1);
      }
    }

    return maximumDepth;
  })();

  const commentMatches = code.match(/\/\/.*|\/\*[\s\S]*?\*\//g) || [];
  const commentCount = commentMatches.length;

  const commentRatio = nonEmptyLines.length
    ? Math.round((commentCount / nonEmptyLines.length) * 100)
    : 0;

  const averageFunctionSize = functionCount
    ? Math.round(nonEmptyLines.length / functionCount)
    : 0;

  const repeatedLines = nonEmptyLines
    .map((line) => line.trim())
    .filter((line) => line.length >= 20);

  const lineFrequency = new Map();

  repeatedLines.forEach((line) => {
    lineFrequency.set(line, (lineFrequency.get(line) || 0) + 1);
  });

  const duplicateLineCount = [...lineFrequency.values()].reduce(
    (total, count) => total + Math.max(0, count - 1),
    0,
  );

  const complexityScore = Math.max(1, conditionalCount + 1);

  const complexityLevel =
    complexityScore <= 5
      ? "Low"
      : complexityScore <= 10
        ? "Moderate"
        : complexityScore <= 20
          ? "High"
          : "Very High";

  const complexitySignals = [];

  if (complexityScore > 10) {
    complexitySignals.push("High decision complexity");
    addSignal(
      "High decision complexity",
      "Simplify conditional logic and extract complex decision-making into smaller functions.",
    );
  }

  if (nestingDepth > 4) {
    complexitySignals.push("Deep nesting");
    addSignal(
      "Deep nesting",
      "Reduce nested blocks by extracting helper functions or using early returns.",
    );
  }

  if (averageFunctionSize > 40) {
    addSignal(
      "Large function size",
      "Break large functions into smaller, focused functions.",
    );
  }

  if (duplicateLineCount > 2) {
    addSignal(
      "Repeated code patterns",
      "Consider extracting repeated logic into reusable functions or shared utilities.",
    );
  }

  if (commentRatio === 0 && lineCount > 30) {
    addSignal(
      "No code comments",
      "Add meaningful documentation to explain complex or non-obvious logic.",
    );
  }

  const maintainabilityScore = Math.max(
    0,
    Math.min(
      100,
      100 -
        Math.max(0, complexityScore - 5) * 2 -
        Math.max(0, nestingDepth - 3) * 4 -
        Math.max(0, averageFunctionSize - 30) * 0.5 -
        duplicateLineCount * 3 -
        (averageLineLength > 120 ? 5 : 0),
    ),
  );

  const qualityScore = Math.max(
    0,
    Math.min(
      100,
      Math.round(
        100 -
          signals.length * 5 -
          Math.max(0, complexityScore - 5) * 2 -
          Math.max(0, nestingDepth - 3) * 3,
      ),
    ),
  );

  const commentDensity =
    nonEmptyLines.length > 0
      ? Number((commentCount / nonEmptyLines.length).toFixed(2))
      : 0;

  return {
    language,
    metrics: {
      lineCount,
      nonEmptyLines: nonEmptyLines.length,
      characterCount,
      averageLineLength,
      functionCount,
      commentCount,
      classCount,
      conditionalCount,
      loopCount,
      nestingDepth,
      averageFunctionSize,
      duplicateLineCount,
      commentDensity,
    },
    quality: {
      score: qualityScore,
      label:
        qualityScore >= 85
          ? "Excellent"
          : qualityScore >= 70
            ? "Good"
            : qualityScore >= 50
              ? "Needs Improvement"
              : "Poor",
    },
    complexity: {
      score: complexityScore,
      level: complexityLevel,
      decisionPoints: conditionalCount,
      nestingDepth,
      signals: complexitySignals,
    },
    maintainability: {
      score: Math.round(maintainabilityScore),
      label:
        maintainabilityScore >= 85
          ? "Highly Maintainable"
          : maintainabilityScore >= 70
            ? "Maintainable"
            : maintainabilityScore >= 50
              ? "Moderate"
              : "Difficult to Maintain",
    },
    duplication: {
      repeatedLineCount: duplicateLineCount,
      status:
        duplicateLineCount === 0
          ? "No repeated lines detected"
          : "Potential repeated code detected",
    },
    signals,
    recommendations,
    aiStyleDetection: {
      status: "Heuristic analysis only",
      message:
        "These patterns cannot reliably determine whether code was written by AI or a human.",
    },
  };
};

module.exports = analyzeCode;
