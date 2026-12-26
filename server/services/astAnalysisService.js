const parser = require("@babel/parser");

const analyzeJavaScriptAST = (code) => {
  const ast = parser.parse(code, {
    sourceType: "unambiguous",
    plugins: ["jsx", "typescript"],
    errorRecovery: false,
    allowReturnOutsideFunction: true,
  });

  const metrics = {
    functionCount: 0,
    arrowFunctionCount: 0,
    asyncFunctionCount: 0,
    generatorFunctionCount: 0,
    methodCount: 0,
    totalParameters: 0,
    maximumParameters: 0,
    averageParameters: 0,
    classCount: 0,
    conditionalCount: 0,
    loopCount: 0,
    logicalExpressionCount: 0,
    tryCatchCount: 0,
    catchClauseCount: 0,
    switchCaseCount: 0,
    returnCount: 0,
    importCount: 0,
    exportCount: 0,
    maximumNestingDepth: 0,
    decisionPointCount: 0,
    cyclomaticComplexity: 1,
    analyzedFunctionCount: 0,
    averageFunctionComplexity: 0,
    maximumFunctionComplexity: 0,
  };

  const functionTypes = new Set([
    "FunctionDeclaration",
    "FunctionExpression",
    "ArrowFunctionExpression",
    "ObjectMethod",
    "ClassMethod",
    "ClassPrivateMethod",
  ]);

  const methodTypes = new Set([
    "ObjectMethod",
    "ClassMethod",
    "ClassPrivateMethod",
  ]);

  const loopTypes = new Set([
    "ForStatement",
    "ForInStatement",
    "ForOfStatement",
    "WhileStatement",
    "DoWhileStatement",
  ]);

  const nestingTypes = new Set([
    "IfStatement",
    "ForStatement",
    "ForInStatement",
    "ForOfStatement",
    "WhileStatement",
    "DoWhileStatement",
    "SwitchStatement",
    "TryStatement",
    "CatchClause",
  ]);

  const functionScopes = [];
  const functionDetails = [];
  let functionSequence = 0;

  const getFunctionName = (node, sequence) => {
    if (node.id?.name) {
      return node.id.name;
    }

    if (node.key?.name) {
      return node.key.name;
    }

    if (node.key?.value) {
      return String(node.key.value);
    }

    if (node.type === "ArrowFunctionExpression") {
      return `Arrow function ${sequence}`;
    }

    if (node.type === "FunctionExpression") {
      return `Function expression ${sequence}`;
    }

    return `Function ${sequence}`;
  };

  const visit = (node, depth = 0) => {
    if (!node || typeof node !== "object") {
      return;
    }

    if (Array.isArray(node)) {
      node.forEach((child) => visit(child, depth));
      return;
    }

    if (typeof node.type !== "string") {
      return;
    }

    const isFunction = functionTypes.has(node.type);

    if (isFunction) {
      functionSequence += 1;
      metrics.functionCount += 1;

      if (node.type === "ArrowFunctionExpression") {
        metrics.arrowFunctionCount += 1;
      }

      if (methodTypes.has(node.type)) {
        metrics.methodCount += 1;
      }

      if (node.async) {
        metrics.asyncFunctionCount += 1;
      }

      if (node.generator) {
        metrics.generatorFunctionCount += 1;
      }

      const parameterCount = node.params?.length || 0;

      metrics.totalParameters += parameterCount;
      metrics.maximumParameters = Math.max(
        metrics.maximumParameters,
        parameterCount,
      );

      functionScopes.push({
        name: getFunctionName(node, functionSequence),
        type: node.type,
        parameterCount,
        decisionPoints: 0,
      });
    }

    if (node.type === "ClassDeclaration" || node.type === "ClassExpression") {
      metrics.classCount += 1;
    }

    let isDecisionPoint = false;

    if (node.type === "IfStatement" || node.type === "ConditionalExpression") {
      metrics.conditionalCount += 1;
      isDecisionPoint = true;
    }

    if (node.type === "SwitchCase" && node.test !== null) {
      metrics.conditionalCount += 1;
      metrics.switchCaseCount += 1;
      isDecisionPoint = true;
    }

    if (loopTypes.has(node.type)) {
      metrics.loopCount += 1;
      isDecisionPoint = true;
    }

    if (
      node.type === "LogicalExpression" &&
      ["&&", "||", "??"].includes(node.operator)
    ) {
      metrics.logicalExpressionCount += 1;
      isDecisionPoint = true;
    }

    if (node.type === "TryStatement") {
      metrics.tryCatchCount += 1;
    }

    if (node.type === "CatchClause") {
      metrics.catchClauseCount += 1;
      isDecisionPoint = true;
    }

    if (isDecisionPoint) {
      metrics.decisionPointCount += 1;

      if (functionScopes.length > 0) {
        functionScopes[functionScopes.length - 1].decisionPoints += 1;
      }
    }

    if (node.type === "ReturnStatement") {
      metrics.returnCount += 1;
    }

    if (node.type === "ImportDeclaration" || node.type === "ImportExpression") {
      metrics.importCount += 1;
    }

    if (
      node.type === "ExportNamedDeclaration" ||
      node.type === "ExportDefaultDeclaration" ||
      node.type === "ExportAllDeclaration"
    ) {
      metrics.exportCount += 1;
    }

    const nextDepth = nestingTypes.has(node.type) ? depth + 1 : depth;

    metrics.maximumNestingDepth = Math.max(
      metrics.maximumNestingDepth,
      nextDepth,
    );

    Object.entries(node).forEach(([key, value]) => {
      if (
        ![
          "loc",
          "start",
          "end",
          "tokens",
          "comments",
          "errors",
          "leadingComments",
          "innerComments",
          "trailingComments",
        ].includes(key)
      ) {
        visit(value, nextDepth);
      }
    });

    if (isFunction) {
      const functionScope = functionScopes.pop();
      const complexity = 1 + functionScope.decisionPoints;

      functionDetails.push({
        name: functionScope.name,
        type: functionScope.type,
        parameterCount: functionScope.parameterCount,
        decisionPoints: functionScope.decisionPoints,
        complexity,
        complexityLevel:
          complexity <= 5
            ? "Low"
            : complexity <= 10
              ? "Moderate"
              : complexity <= 20
                ? "High"
                : "Very High",
      });
    }
  };

  visit(ast);

  const functionComplexities = functionDetails.map((item) => item.complexity);

  metrics.cyclomaticComplexity = 1 + metrics.decisionPointCount;
  metrics.analyzedFunctionCount = functionDetails.length;

  metrics.averageParameters =
    metrics.functionCount > 0
      ? Number((metrics.totalParameters / metrics.functionCount).toFixed(2))
      : 0;

  metrics.averageFunctionComplexity =
    functionComplexities.length > 0
      ? Number(
          (
            functionComplexities.reduce((total, value) => total + value, 0) /
            functionComplexities.length
          ).toFixed(2),
        )
      : 0;

  metrics.maximumFunctionComplexity =
    functionComplexities.length > 0 ? Math.max(...functionComplexities) : 0;

  return {
    parser: "Babel AST",
    metrics,
    functions: functionDetails,
    complexityLevel:
      metrics.cyclomaticComplexity <= 5
        ? "Low"
        : metrics.cyclomaticComplexity <= 10
          ? "Moderate"
          : metrics.cyclomaticComplexity <= 20
            ? "High"
            : "Very High",
  };
};

module.exports = analyzeJavaScriptAST;
