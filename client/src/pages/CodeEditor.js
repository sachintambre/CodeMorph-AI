import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Editor from "@monaco-editor/react";
import {
  Activity,
  AlertCircle,
  ArrowDownToLine,
  CheckCircle2,
  Code2,
  FileCode2,
  Gauge,
  History,
  Loader2,
  Play,
  RefreshCw,
  Sparkles,
  WandSparkles,
  XCircle,
  TrendingUp,
  Layers,
  GitBranch,
  ShieldCheck,
  Braces,
  Binary,
  Workflow,
  Package,
  GitCommitHorizontal,
  Zap,
  Settings2,
  Hash,
  FunctionSquare,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { analyzeCode } from "../features/analyzer/analyzerSlice";
import { humanizeCode } from "../features/humanizer/humanizerSlice";
import { fetchDashboardStats } from "../features/dashboard/dashboardSlice";
import "../styles/CodeEditor.css";

const languages = [
  { value: "javascript", label: "JavaScript" },
  { value: "python", label: "Python" },
  { value: "java", label: "Java" },
  { value: "typescript", label: "TypeScript" },
  { value: "cpp", label: "C++" },
  { value: "c", label: "C" },
  { value: "csharp", label: "C#" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "sql", label: "SQL" },
];

const ScoreCard = ({ title, score, label, icon: Icon }) => (
  <div className="advanced-score-card">
    <div className="advanced-score-heading">
      <span>{title}</span>
      <Icon size={17} />
    </div>
    <div className="advanced-score-value">
      <strong>{score ?? 0}</strong>
      <span>/100</span>
    </div>
    <div className="advanced-score-track">
      <div
        style={{
          width: `${Math.max(0, Math.min(100, score ?? 0))}%`,
        }}
      />
    </div>
    <span className="advanced-score-label">{label || "Not available"}</span>
  </div>
);

const DetailMetric = ({ label, value, icon: Icon }) => (
  <div className="advanced-detail-metric">
    <div className="advanced-detail-icon">
      <Icon size={17} />
    </div>
    <span>{label}</span>
    <strong>{value ?? 0}</strong>
  </div>
);

const ASTMetric = ({ label, value, icon: Icon }) => (
  <div className="ast-metric-card">
    <div className="ast-metric-icon">
      <Icon size={17} />
    </div>
    <div>
      <span>{label}</span>
      <strong>{value ?? 0}</strong>
    </div>
  </div>
);

const FunctionComplexityTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;

  const item = payload[0].payload;

  return (
    <div
      style={{
        background: "#151c2c",
        border: "1px solid #34415b",
        borderRadius: "10px",
        padding: "12px 15px",
        color: "#f1f5f9",
        boxShadow: "0 8px 25px rgba(0,0,0,0.3)",
      }}
    >
      <strong style={{ display: "block", marginBottom: "9px" }}>{label}</strong>
      <div style={{ fontSize: "12px", color: "#cbd5e1", lineHeight: 2 }}>
        <div>Complexity: {item.complexity}</div>
        <div>Parameters: {item.parameterCount}</div>
        <div>Decision points: {item.decisionPoints}</div>
        <div>Classification: {item.complexityLevel}</div>
      </div>
    </div>
  );
};

const CodeEditor = () => {
  const dispatch = useDispatch();

  const analyzer = useSelector((state) => state.analyzer);
  const humanizer = useSelector((state) => state.humanizer);
  const user = useSelector((state) => state.auth.user);

  const [language, setLanguage] = useState(
    () => localStorage.getItem("codemorph-default-language") || "javascript",
  );
  const [editorTheme] = useState(
    () => localStorage.getItem("codemorph-editor-theme") || "vs-dark",
  );
  const [code, setCode] = useState("");
  const [instructions, setInstructions] = useState("");
  const [activeTab, setActiveTab] = useState("analysis");
  const [outputCode, setOutputCode] = useState("");

  const staticAnalysis = analyzer.results?.analysis?.static;
  const aiAnalysis = analyzer.results?.analysis?.ai;
  const metrics = staticAnalysis?.metrics;
  const quality = staticAnalysis?.quality;
  const complexity = staticAnalysis?.complexity;
  const maintainability = staticAnalysis?.maintainability;
  const duplication = staticAnalysis?.duplication;
  const ast = staticAnalysis?.ast;
  const astMetrics = ast?.metrics;
  const functionDetails = Array.isArray(ast?.functions) ? ast.functions : [];

  const isAnalyzing = analyzer.status === "loading";
  const isHumanizing = humanizer.status === "loading";

  const handleAnalyze = async () => {
    if (!code.trim() || isAnalyzing) return;

    setActiveTab("analysis");

    try {
      await dispatch(analyzeCode({ code, language })).unwrap();
      dispatch(fetchDashboardStats());
    } catch (error) {
      return;
    }
  };

  const handleHumanize = async () => {
    if (!code.trim() || isHumanizing) return;

    setActiveTab("humanized");

    try {
      const result = await dispatch(
        humanizeCode({ code, language, instructions }),
      ).unwrap();

      setOutputCode(result.humanizedCode || "");
      dispatch(fetchDashboardStats());
    } catch (error) {
      setOutputCode("");
    }
  };

  const handleDownload = () => {
    if (!outputCode) return;

    const blob = new Blob([outputCode], {
      type: "text/plain;charset=utf-8",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `humanized-code.${language === "javascript" ? "js" : language}`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setCode("");
    setOutputCode("");
    setInstructions("");
    setActiveTab("analysis");
  };

  const getEditorLanguage = () => {
    if (language === "csharp") return "csharp";
    if (language === "cpp") return "cpp";
    return language;
  };

  return (
    <main className="editor-page">
      <header className="editor-header">
        <div>
          <div className="editor-eyebrow">
            <Sparkles size={15} />
            CODEMORPH AI WORKSPACE
          </div>
          <h1>Code Intelligence Studio</h1>
          <p>
            Analyze code quality, discover potential issues, and improve
            readability from one workspace.
          </p>
        </div>

        <div className="editor-user">
          <div className="editor-avatar">
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <span>{user?.name || "Developer"}</span>
        </div>
      </header>

      <section className="editor-workspace">
        <div className="editor-main-panel">
          <div className="editor-toolbar">
            <div className="editor-file-info">
              <FileCode2 size={17} />
              <span>Untitled Code</span>
              <span className="editor-unsaved-dot" />
            </div>

            <div className="editor-toolbar-actions">
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                className="editor-language-select"
              >
                {languages.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>

              <button
                type="button"
                className="editor-icon-button"
                onClick={handleReset}
                title="Clear editor"
              >
                <RefreshCw size={16} />
              </button>
            </div>
          </div>

          <div className="monaco-container">
            <Editor
              height="440px"
              language={getEditorLanguage()}
              theme={editorTheme}
              value={code}
              onChange={(value) => setCode(value || "")}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: "Consolas, monospace",
                lineNumbers: "on",
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 2,
                wordWrap: "on",
                padding: { top: 18 },
                renderLineHighlight: "all",
                smoothScrolling: true,
                cursorBlinking: "smooth",
              }}
            />
          </div>

          <div className="editor-footer">
            <span>
              <Code2 size={14} />
              {language.toUpperCase()}
            </span>
            <span>{code.split("\n").length} lines</span>
            <span>{code.length} characters</span>
          </div>

          <div className="editor-action-bar">
            <button
              type="button"
              className="editor-analyze-button"
              onClick={handleAnalyze}
              disabled={!code.trim() || isAnalyzing}
            >
              {isAnalyzing ? (
                <Loader2 size={17} className="editor-spin" />
              ) : (
                <Play size={16} />
              )}
              {isAnalyzing ? "Analyzing..." : "Analyze Code"}
            </button>

            <button
              type="button"
              className="editor-humanize-button"
              onClick={handleHumanize}
              disabled={!code.trim() || isHumanizing}
            >
              {isHumanizing ? (
                <Loader2 size={17} className="editor-spin" />
              ) : (
                <WandSparkles size={17} />
              )}
              {isHumanizing ? "Humanizing..." : "Humanize Code"}
            </button>
          </div>

          <div className="editor-instructions">
            <label htmlFor="humanizer-instructions">
              <Sparkles size={15} />
              Humanization instructions
              <span>Optional</span>
            </label>
            <textarea
              id="humanizer-instructions"
              value={instructions}
              onChange={(event) => setInstructions(event.target.value)}
              maxLength={1000}
              placeholder="Example: Improve variable names, simplify the logic, and make the code easier to maintain..."
            />
            <small>{instructions.length}/1000 characters</small>
          </div>
        </div>

        <aside className="editor-side-panel">
          <div className="results-heading">
            <div>
              <span className="results-eyebrow">WORKSPACE RESULTS</span>
              <h2>Insights</h2>
            </div>
            <Activity size={20} />
          </div>

          <div className="results-tabs">
            <button
              type="button"
              className={activeTab === "analysis" ? "active" : ""}
              onClick={() => setActiveTab("analysis")}
            >
              <Gauge size={15} />
              Analysis
            </button>
            <button
              type="button"
              className={activeTab === "humanized" ? "active" : ""}
              onClick={() => setActiveTab("humanized")}
            >
              <WandSparkles size={15} />
              Humanized
            </button>
          </div>

          {activeTab === "analysis" && (
            <div className="results-content">
              {!staticAnalysis && analyzer.status !== "loading" && (
                <div className="results-empty">
                  <div className="results-empty-icon">
                    <FileCode2 size={27} />
                  </div>
                  <h3>No analysis yet</h3>
                  <p>
                    Add code to the editor and select Analyze Code to see
                    quality metrics and recommendations.
                  </p>
                </div>
              )}

              {isAnalyzing && (
                <div className="results-loading">
                  <Loader2 size={25} className="editor-spin" />
                  <p>Analyzing your code...</p>
                </div>
              )}

              {analyzer.status === "failed" && (
                <div className="results-error">
                  <AlertCircle size={19} />
                  <span>{analyzer.error || "Analysis failed."}</span>
                </div>
              )}

              {staticAnalysis && analyzer.status === "succeeded" && (
                <>
                  <div className="quality-card">
                    <div className="quality-card-heading">
                      <span>CODE QUALITY SCORE</span>
                      <Gauge size={17} />
                    </div>
                    <div className="quality-score">
                      <strong>{quality?.score ?? 0}</strong>
                      <span>/100</span>
                    </div>
                    <div className="quality-progress">
                      <div
                        style={{
                          width: `${quality?.score ?? 0}%`,
                        }}
                      />
                    </div>
                    <span className="quality-label">
                      {quality?.label || "Not available"}
                    </span>
                  </div>

                  <div className="advanced-score-grid">
                    <ScoreCard
                      title="MAINTAINABILITY"
                      score={maintainability?.score}
                      label={maintainability?.label}
                      icon={TrendingUp}
                    />
                    <ScoreCard
                      title="CODE COMPLEXITY"
                      score={Math.max(0, 100 - (complexity?.score ?? 1) * 5)}
                      label={complexity?.level || "Not available"}
                      icon={Gauge}
                    />
                  </div>

                  <div className="insight-section">
                    <h3>
                      <Layers size={16} />
                      Code Structure
                    </h3>
                    <div className="advanced-detail-grid">
                      <DetailMetric
                        label="Functions"
                        value={metrics?.functionCount}
                        icon={Code2}
                      />
                      <DetailMetric
                        label="Classes"
                        value={metrics?.classCount}
                        icon={Braces}
                      />
                      <DetailMetric
                        label="Conditionals"
                        value={metrics?.conditionalCount}
                        icon={GitBranch}
                      />
                      <DetailMetric
                        label="Loops"
                        value={metrics?.loopCount}
                        icon={RefreshCw}
                      />
                      <DetailMetric
                        label="Nesting depth"
                        value={metrics?.nestingDepth}
                        icon={Layers}
                      />
                      <DetailMetric
                        label="Avg. function size"
                        value={metrics?.averageFunctionSize}
                        icon={FileCode2}
                      />
                    </div>
                  </div>

                  <div className="insight-section">
                    <h3>
                      <Binary size={16} />
                      AST Code Intelligence
                    </h3>

                    {ast?.parser === "Babel AST" && astMetrics ? (
                      <>
                        <div className="ast-status">
                          <span className="ast-status-indicator" />
                          <div>
                            <strong>AST analysis completed</strong>
                            <small>{ast.parser} parser</small>
                          </div>
                          <CheckCircle2 size={17} />
                        </div>

                        <div className="ast-complexity-card">
                          <div>
                            <span>Cyclomatic complexity</span>
                            <strong>
                              {astMetrics.cyclomaticComplexity ?? 1}
                            </strong>
                          </div>
                          <span
                            className={`ast-complexity-level ${ast.complexityLevel?.toLowerCase().replace(/\s+/g, "-")}`}
                          >
                            {ast.complexityLevel || "Not available"}
                          </span>
                        </div>

                        <div className="advanced-insight-row">
                          <span>AST decision points</span>
                          <strong>{astMetrics.decisionPointCount ?? 0}</strong>
                        </div>

                        <div className="ast-metric-grid">
                          <ASTMetric
                            label="Functions"
                            value={astMetrics.functionCount}
                            icon={Code2}
                          />
                          <ASTMetric
                            label="Arrow functions"
                            value={astMetrics.arrowFunctionCount}
                            icon={Braces}
                          />
                          <ASTMetric
                            label="Async functions"
                            value={astMetrics.asyncFunctionCount}
                            icon={Zap}
                          />
                          <ASTMetric
                            label="Generator functions"
                            value={astMetrics.generatorFunctionCount}
                            icon={Workflow}
                          />
                          <ASTMetric
                            label="Methods"
                            value={astMetrics.methodCount}
                            icon={FunctionSquare}
                          />
                          <ASTMetric
                            label="Classes"
                            value={astMetrics.classCount}
                            icon={Layers}
                          />
                          <ASTMetric
                            label="Conditionals"
                            value={astMetrics.conditionalCount}
                            icon={GitBranch}
                          />
                          <ASTMetric
                            label="Loops"
                            value={astMetrics.loopCount}
                            icon={RefreshCw}
                          />
                          <ASTMetric
                            label="Logical expressions"
                            value={astMetrics.logicalExpressionCount}
                            icon={Workflow}
                          />
                          <ASTMetric
                            label="Maximum nesting"
                            value={astMetrics.maximumNestingDepth}
                            icon={Layers}
                          />
                          <ASTMetric
                            label="Return statements"
                            value={astMetrics.returnCount}
                            icon={GitCommitHorizontal}
                          />
                          <ASTMetric
                            label="Imports"
                            value={astMetrics.importCount}
                            icon={Package}
                          />
                          <ASTMetric
                            label="Exports"
                            value={astMetrics.exportCount}
                            icon={ArrowDownToLine}
                          />
                          <ASTMetric
                            label="Try/catch blocks"
                            value={astMetrics.tryCatchCount}
                            icon={ShieldCheck}
                          />
                          <ASTMetric
                            label="Catch clauses"
                            value={astMetrics.catchClauseCount}
                            icon={ShieldCheck}
                          />
                          <ASTMetric
                            label="Switch cases"
                            value={astMetrics.switchCaseCount}
                            icon={GitBranch}
                          />
                        </div>

                        <div className="insight-section">
                          <h3>
                            <Settings2 size={16} />
                            Function Complexity
                          </h3>

                          <div className="ast-metric-grid">
                            <ASTMetric
                              label="Analyzed functions"
                              value={astMetrics.analyzedFunctionCount}
                              icon={Code2}
                            />
                            <ASTMetric
                              label="Average complexity"
                              value={astMetrics.averageFunctionComplexity}
                              icon={Gauge}
                            />
                            <ASTMetric
                              label="Maximum complexity"
                              value={astMetrics.maximumFunctionComplexity}
                              icon={TrendingUp}
                            />
                            <ASTMetric
                              label="Decision points"
                              value={astMetrics.decisionPointCount}
                              icon={GitCommitHorizontal}
                            />
                          </div>

                          <div className="advanced-insight-row">
                            <span>File-level complexity</span>
                            <strong>
                              {astMetrics.cyclomaticComplexity ?? 1}
                            </strong>
                          </div>

                          <div
                            style={{
                              marginTop: "18px",
                              padding: "16px",
                              borderRadius: "12px",
                              border: "1px solid rgba(148, 163, 184, 0.16)",
                              background: "rgba(15, 23, 42, 0.28)",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                gap: "10px",
                                marginBottom: "5px",
                              }}
                            >
                              <strong
                                style={{
                                  fontSize: "13px",
                                  color: "var(--text-primary, #e2e8f0)",
                                }}
                              >
                                Complexity Distribution
                              </strong>
                              <span
                                style={{
                                  fontSize: "11px",
                                  color: "var(--text-secondary, #94a3b8)",
                                }}
                              >
                                {functionDetails.length} functions
                              </span>
                            </div>

                            <p
                              style={{
                                fontSize: "11px",
                                lineHeight: 1.6,
                                color: "var(--text-secondary, #94a3b8)",
                                margin: "0 0 14px",
                              }}
                            >
                              Compare cyclomatic complexity across individual
                              functions.
                            </p>

                            {functionDetails.length > 0 ? (
                              <ResponsiveContainer
                                width="100%"
                                height={Math.min(
                                  420,
                                  Math.max(220, functionDetails.length * 48),
                                )}
                              >
                                <BarChart
                                  data={functionDetails}
                                  layout="vertical"
                                  margin={{
                                    top: 5,
                                    right: 18,
                                    left: 5,
                                    bottom: 5,
                                  }}
                                >
                                  <CartesianGrid
                                    stroke="#334155"
                                    strokeDasharray="3 3"
                                    horizontal={false}
                                  />
                                  <XAxis
                                    type="number"
                                    allowDecimals={false}
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                      fill: "#94a3b8",
                                      fontSize: 11,
                                    }}
                                    domain={[0, "dataMax + 1"]}
                                  />
                                  <YAxis
                                    type="category"
                                    dataKey="name"
                                    width={105}
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{
                                      fill: "#cbd5e1",
                                      fontSize: 11,
                                    }}
                                  />
                                  <Tooltip
                                    content={<FunctionComplexityTooltip />}
                                    cursor={{
                                      fill: "rgba(148, 163, 184, 0.08)",
                                    }}
                                  />
                                  <Bar
                                    dataKey="complexity"
                                    name="Complexity"
                                    fill="#8b5cf6"
                                    radius={[0, 5, 5, 0]}
                                    barSize={19}
                                  />
                                </BarChart>
                              </ResponsiveContainer>
                            ) : (
                              <div
                                style={{
                                  minHeight: "130px",
                                  display: "flex",
                                  flexDirection: "column",
                                  justifyContent: "center",
                                  alignItems: "center",
                                  gap: "8px",
                                  color: "var(--text-secondary, #94a3b8)",
                                  textAlign: "center",
                                  fontSize: "12px",
                                }}
                              >
                                <FunctionSquare size={24} />
                                No individual function details are available.
                              </div>
                            )}
                          </div>

                          {functionDetails.length > 0 && (
                            <div
                              style={{
                                display: "flex",
                                flexDirection: "column",
                                gap: "8px",
                                marginTop: "12px",
                              }}
                            >
                              {functionDetails.map((item, index) => (
                                <div
                                  key={`${item.name}-${index}`}
                                  style={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    gap: "10px",
                                    padding: "10px 12px",
                                    borderRadius: "9px",
                                    background: "rgba(148, 163, 184, 0.06)",
                                    border:
                                      "1px solid rgba(148, 163, 184, 0.12)",
                                  }}
                                >
                                  <div
                                    style={{
                                      minWidth: 0,
                                      display: "flex",
                                      flexDirection: "column",
                                      gap: "4px",
                                    }}
                                  >
                                    <strong
                                      style={{
                                        fontSize: "12px",
                                        color: "var(--text-primary, #e2e8f0)",
                                        overflowWrap: "anywhere",
                                      }}
                                    >
                                      {item.name}
                                    </strong>
                                    <span
                                      style={{
                                        fontSize: "10px",
                                        color: "var(--text-secondary, #94a3b8)",
                                      }}
                                    >
                                      {item.parameterCount} parameters ·{" "}
                                      {item.decisionPoints} decision points
                                    </span>
                                  </div>
                                  <div
                                    style={{
                                      display: "flex",
                                      flexDirection: "column",
                                      alignItems: "flex-end",
                                      gap: "3px",
                                      flexShrink: 0,
                                    }}
                                  >
                                    <strong
                                      style={{
                                        fontSize: "15px",
                                        color: "#a78bfa",
                                      }}
                                    >
                                      {item.complexity}
                                    </strong>
                                    <span
                                      style={{
                                        fontSize: "10px",
                                        color: "var(--text-secondary, #94a3b8)",
                                      }}
                                    >
                                      {item.complexityLevel}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="insight-section">
                          <h3>
                            <Hash size={16} />
                            Parameter Analysis
                          </h3>

                          <div className="ast-metric-grid">
                            <ASTMetric
                              label="Total parameters"
                              value={astMetrics.totalParameters}
                              icon={Hash}
                            />
                            <ASTMetric
                              label="Maximum parameters"
                              value={astMetrics.maximumParameters}
                              icon={TrendingUp}
                            />
                            <ASTMetric
                              label="Average parameters"
                              value={astMetrics.averageParameters}
                              icon={Gauge}
                            />
                            <ASTMetric
                              label="Total functions"
                              value={astMetrics.functionCount}
                              icon={FunctionSquare}
                            />
                          </div>
                        </div>

                        <p className="ast-method-note">
                          AST metrics are derived from parsed syntax. Cyclomatic
                          complexity measures decision paths, function
                          complexity is calculated separately, and nesting depth
                          is based on structural control-flow nodes.
                        </p>
                      </>
                    ) : ast?.available === false ? (
                      <div className="ast-unavailable">
                        <AlertCircle size={17} />
                        <p>{ast.message || "AST analysis is unavailable."}</p>
                      </div>
                    ) : (
                      <div className="ast-unavailable">
                        <AlertCircle size={17} />
                        <p>
                          AST analysis is not available for the selected
                          language.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="insight-section">
                    <h3>
                      <ShieldCheck size={16} />
                      Maintainability Insights
                    </h3>
                    <div className="advanced-insight-row">
                      <span>Maintainability rating</span>
                      <strong>
                        {maintainability?.label || "Not available"}
                      </strong>
                    </div>
                    <div className="advanced-insight-row">
                      <span>Decision points</span>
                      <strong>{complexity?.decisionPoints ?? 0}</strong>
                    </div>
                    <div className="advanced-insight-row">
                      <span>Complexity level</span>
                      <strong>{complexity?.level || "Not available"}</strong>
                    </div>
                    <div className="advanced-insight-row">
                      <span>Comment density</span>
                      <strong>{metrics?.commentDensity ?? 0}</strong>
                    </div>
                  </div>

                  <div className="insight-section">
                    <h3>
                      <GitBranch size={16} />
                      Duplication Analysis
                    </h3>
                    <div className="duplication-card">
                      <div>
                        <span>Repeated lines detected</span>
                        <strong>
                          {duplication?.repeatedLineCount ??
                            metrics?.duplicateLineCount ??
                            0}
                        </strong>
                      </div>
                      <p>
                        {duplication?.status ||
                          "Duplication information is unavailable."}
                      </p>
                    </div>
                  </div>

                  <div className="insight-section">
                    <h3>
                      <AlertCircle size={16} />
                      Detected Signals
                    </h3>
                    {staticAnalysis.signals?.length ? (
                      staticAnalysis.signals.map((signal, index) => (
                        <div
                          className="insight-item"
                          key={`${signal}-${index}`}
                        >
                          <AlertCircle size={15} />
                          <span>{signal}</span>
                        </div>
                      ))
                    ) : (
                      <div className="insight-success">
                        <CheckCircle2 size={16} />
                        No configured warning patterns detected.
                      </div>
                    )}
                  </div>

                  <div className="insight-section">
                    <h3>
                      <Sparkles size={16} />
                      Recommendations
                    </h3>
                    {staticAnalysis.recommendations?.length ? (
                      staticAnalysis.recommendations.map((item, index) => (
                        <div
                          className="recommendation-item"
                          key={`${item}-${index}`}
                        >
                          <span>{index + 1}</span>
                          <p>{item}</p>
                        </div>
                      ))
                    ) : (
                      <div className="insight-success">
                        <CheckCircle2 size={16} />
                        No additional recommendations.
                      </div>
                    )}
                  </div>

                  <div className="ai-status-card">
                    <div className="ai-status-heading">
                      <Sparkles size={16} />
                      AI Analysis
                    </div>
                    <p>
                      {aiAnalysis?.available
                        ? "AI analysis is available."
                        : aiAnalysis?.message ||
                          "AI analysis information is not available."}
                    </p>
                    <small>
                      Code style detection is heuristic and cannot reliably
                      identify whether code was written by AI or a human.
                    </small>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === "humanized" && (
            <div className="results-content">
              {humanizer.status === "loading" && (
                <div className="results-loading">
                  <Loader2 size={25} className="editor-spin" />
                  <p>Humanizing your code...</p>
                </div>
              )}

              {humanizer.status === "failed" && (
                <div className="results-error">
                  <XCircle size={19} />
                  <span>
                    {humanizer.error || "Humanization could not be completed."}
                  </span>
                </div>
              )}

              {humanizer.status === "succeeded" && outputCode && (
                <div className="humanized-result">
                  <div className="humanized-result-heading">
                    <CheckCircle2 size={17} />
                    Humanized code ready
                  </div>
                  <pre>{outputCode}</pre>
                  <button
                    type="button"
                    className="download-code-button"
                    onClick={handleDownload}
                  >
                    <ArrowDownToLine size={16} />
                    Download code
                  </button>
                </div>
              )}

              {humanizer.status === "idle" && !outputCode && (
                <div className="results-empty">
                  <div className="results-empty-icon">
                    <WandSparkles size={27} />
                  </div>
                  <h3>No transformed code</h3>
                  <p>
                    Select Humanize Code to request a more readable version of
                    your code.
                  </p>
                </div>
              )}
            </div>
          )}
        </aside>
      </section>

      <div className="editor-bottom-note">
        <History size={15} />
        Your analysis and humanization requests are saved to your account
        history when successfully completed.
      </div>
    </main>
  );
};

export default CodeEditor;
