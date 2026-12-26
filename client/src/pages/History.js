import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  Binary,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Code2,
  Eye,
  FileCode2,
  Filter,
  GitCommitHorizontal,
  Loader2,
  Package,
  Search,
  Trash2,
  Workflow,
  X,
  Gauge,
  TrendingUp,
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
import api from "../services/api";
import "../styles/History.css";

const ASTMetric = ({ label, value, icon: Icon }) => (
  <div className="history-ast-metric">
    <div className="history-ast-metric-icon">
      <Icon size={17} />
    </div>
    <div>
      <span>{label}</span>
      <strong>{value ?? 0}</strong>
    </div>
  </div>
);

const HistoryComplexityTooltip = ({ active, payload, label }) => {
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

const History = () => {
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalRecords: 0,
    limit: 10,
  });
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState("");
  const [deleteError, setDeleteError] = useState("");

  const loadHistory = useCallback(async () => {
    setStatus("loading");
    setError("");

    try {
      const response = await api.get("/history", {
        params: {
          page,
          limit: 10,
        },
      });

      const data = response.data.data;

      setRecords(data.history || []);
      setPagination(
        data.pagination || {
          currentPage: page,
          totalPages: 1,
          totalRecords: 0,
          limit: 10,
        },
      );

      setStatus("succeeded");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message || "Unable to load your history.",
      );
      setStatus("failed");
    }
  }, [page]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleView = async (id) => {
    setSelectedRecord(null);
    setDetailLoading(true);
    setDeleteError("");

    try {
      const response = await api.get(`/history/${id}`);
      setSelectedRecord(response.data.data.history);
    } catch (requestError) {
      setDeleteError(
        requestError.response?.data?.message ||
          "Unable to retrieve this history record.",
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this history record?",
    );

    if (!confirmed) return;

    setDeleteLoading(id);
    setDeleteError("");

    try {
      await api.delete(`/history/${id}`);

      if (selectedRecord?._id === id) {
        setSelectedRecord(null);
      }

      if (records.length === 1 && page > 1) {
        setPage((currentPage) => currentPage - 1);
      } else {
        await loadHistory();
      }
    } catch (requestError) {
      setDeleteError(
        requestError.response?.data?.message || "Unable to delete this record.",
      );
    } finally {
      setDeleteLoading("");
    }
  };

  const filteredRecords = records.filter((record) => {
    const matchesFilter = filter === "all" || record.action === filter;
    const searchValue = search.trim().toLowerCase();

    const matchesSearch =
      !searchValue ||
      record.title?.toLowerCase().includes(searchValue) ||
      record.language?.toLowerCase().includes(searchValue) ||
      record.action?.toLowerCase().includes(searchValue);

    return matchesFilter && matchesSearch;
  });

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getActionLabel = (action) => {
    if (action === "humanize") return "Humanization";
    if (action === "both") return "Analysis + Humanization";
    return "Code Analysis";
  };

  const getRecordCode = (record) => {
    return record.originalCode || record.analyzedCode || "No code available.";
  };

  const detailAnalysis =
    selectedRecord?.analysis?.static || selectedRecord?.analysis || null;

  const ast = detailAnalysis?.ast;
  const astMetrics = ast?.metrics;
  const functionDetails = Array.isArray(ast?.functions) ? ast.functions : [];

  return (
    <main className="history-page">
      <header className="history-header">
        <div>
          <div className="history-eyebrow">
            <Activity size={15} />
            CODEMORPH AI WORKSPACE
          </div>
          <h1>Analysis History</h1>
          <p>Review your previous code analyses and humanization requests.</p>
        </div>

        <div className="history-total-card">
          <div className="history-total-icon">
            <FileCode2 size={21} />
          </div>
          <div>
            <strong>{pagination.totalRecords}</strong>
            <span>Total records</span>
          </div>
        </div>
      </header>

      <section className="history-toolbar">
        <div className="history-search">
          <Search size={17} />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by title, language, or action..."
          />
        </div>

        <div className="history-filter">
          <Filter size={16} />
          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            <option value="all">All activities</option>
            <option value="analyze">Code analysis</option>
            <option value="humanize">Humanization</option>
            <option value="both">Analysis + Humanization</option>
          </select>
        </div>
      </section>

      {deleteError && (
        <div className="history-error">
          {deleteError}
          <button
            type="button"
            onClick={() => setDeleteError("")}
            aria-label="Dismiss error"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <section className="history-content">
        <div className="history-section-heading">
          <div>
            <h2>Your activity</h2>
            <p>
              Showing {filteredRecords.length} of {pagination.totalRecords}{" "}
              records on this page
            </p>
          </div>
        </div>

        {status === "loading" && (
          <div className="history-state">
            <Loader2 size={28} className="history-spin" />
            <p>Loading your history...</p>
          </div>
        )}

        {status === "failed" && (
          <div className="history-state history-state-error">
            <p>{error}</p>
            <button type="button" onClick={loadHistory}>
              Try again
            </button>
          </div>
        )}

        {status === "succeeded" && filteredRecords.length === 0 && (
          <div className="history-state">
            <div className="history-empty-icon">
              <FileCode2 size={30} />
            </div>
            <h3>No records found</h3>
            <p>
              {search || filter !== "all"
                ? "Try changing your search or activity filter."
                : "Your completed code analysis and humanization requests will appear here."}
            </p>
          </div>
        )}

        {status === "succeeded" && filteredRecords.length > 0 && (
          <div className="history-table-wrapper">
            <table className="history-table">
              <thead>
                <tr>
                  <th>Activity</th>
                  <th>Language</th>
                  <th>Type</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record._id}>
                    <td>
                      <div className="history-record-title">
                        <div className="history-record-icon">
                          <Code2 size={17} />
                        </div>
                        <div>
                          <strong>{record.title || "Untitled Analysis"}</strong>
                          <span>ID: {record._id?.slice(-8) || "N/A"}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="history-language">
                        {record.language?.toUpperCase() || "UNKNOWN"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`history-action-badge ${record.action || "analyze"}`}
                      >
                        {getActionLabel(record.action)}
                      </span>
                    </td>

                    <td>
                      <div className="history-date">
                        <CalendarDays size={14} />
                        {formatDate(record.createdAt)}
                      </div>
                    </td>

                    <td>
                      <div className="history-row-actions">
                        <button
                          type="button"
                          title="View details"
                          aria-label="View history details"
                          onClick={() => handleView(record._id)}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          title="Delete record"
                          aria-label="Delete history record"
                          className="history-delete-button"
                          disabled={deleteLoading === record._id}
                          onClick={() => handleDelete(record._id)}
                        >
                          {deleteLoading === record._id ? (
                            <Loader2 size={16} className="history-spin" />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {status === "succeeded" && pagination.totalPages > 1 && (
          <div className="history-pagination">
            <span>
              Page {pagination.currentPage} of {pagination.totalPages}
            </span>

            <div>
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((currentPage) => currentPage - 1)}
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((currentPage) => currentPage + 1)}
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </section>

      {(detailLoading || selectedRecord) && (
        <div
          className="history-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedRecord(null);
            }
          }}
        >
          <section className="history-detail-modal">
            <header>
              <div>
                <span>HISTORY RECORD</span>
                <h2>{selectedRecord?.title || "Loading details..."}</h2>
              </div>

              <button
                type="button"
                aria-label="Close details"
                onClick={() => {
                  setSelectedRecord(null);
                  setDetailLoading(false);
                }}
              >
                <X size={20} />
              </button>
            </header>

            {detailLoading ? (
              <div className="history-state">
                <Loader2 size={26} className="history-spin" />
                <p>Retrieving record details...</p>
              </div>
            ) : (
              selectedRecord && (
                <div className="history-detail-content">
                  <div className="history-detail-meta">
                    <div>
                      <span>Language</span>
                      <strong>{selectedRecord.language?.toUpperCase()}</strong>
                    </div>
                    <div>
                      <span>Activity</span>
                      <strong>{getActionLabel(selectedRecord.action)}</strong>
                    </div>
                    <div>
                      <span>Created</span>
                      <strong>{formatDate(selectedRecord.createdAt)}</strong>
                    </div>
                  </div>

                  {detailAnalysis?.quality && (
                    <div className="history-detail-score">
                      <span>Code quality score</span>
                      <strong>{detailAnalysis.quality.score}/100</strong>
                      <small>{detailAnalysis.quality.label}</small>
                    </div>
                  )}

                  <div className="history-code-section">
                    <h3>Original code</h3>
                    <pre>{getRecordCode(selectedRecord)}</pre>
                  </div>

                  {astMetrics && ast?.parser === "Babel AST" && (
                    <section className="history-ast-section">
                      <div className="history-ast-heading">
                        <div>
                          <span>CODE STRUCTURE ANALYSIS</span>
                          <h3>AST Code Intelligence</h3>
                          <p>Syntax-based metrics generated by Babel AST.</p>
                        </div>
                        <div className="history-ast-parser">
                          <Binary size={17} />
                          Babel AST
                        </div>
                      </div>

                      <div className="history-ast-status">
                        <span className="history-ast-status-dot" />
                        <div>
                          <strong>AST analysis completed</strong>
                          <small>Parsed syntax tree successfully.</small>
                        </div>
                        <Activity size={17} />
                      </div>

                      <div className="history-ast-complexity">
                        <div>
                          <span>Cyclomatic complexity</span>
                          <strong>
                            {astMetrics.cyclomaticComplexity ?? 0}
                          </strong>
                        </div>
                        <span
                          className={`history-ast-level ${(ast.complexityLevel || "low").toLowerCase().replace(/\s+/g, "-")}`}
                        >
                          {ast.complexityLevel || "Not available"}
                        </span>
                      </div>

                      <div className="history-ast-grid">
                        <ASTMetric
                          label="Functions"
                          value={astMetrics.functionCount}
                          icon={Workflow}
                        />
                        <ASTMetric
                          label="Arrow functions"
                          value={astMetrics.arrowFunctionCount}
                          icon={GitCommitHorizontal}
                        />
                        <ASTMetric
                          label="Async functions"
                          value={astMetrics.asyncFunctionCount}
                          icon={FunctionSquare}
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
                          icon={Package}
                        />
                        <ASTMetric
                          label="Conditionals"
                          value={astMetrics.conditionalCount}
                          icon={Activity}
                        />
                        <ASTMetric
                          label="Loops"
                          value={astMetrics.loopCount}
                          icon={Workflow}
                        />
                        <ASTMetric
                          label="Logical expressions"
                          value={astMetrics.logicalExpressionCount}
                          icon={Binary}
                        />
                        <ASTMetric
                          label="Decision points"
                          value={astMetrics.decisionPointCount}
                          icon={GitCommitHorizontal}
                        />
                        <ASTMetric
                          label="Maximum nesting"
                          value={astMetrics.maximumNestingDepth}
                          icon={GitCommitHorizontal}
                        />
                        <ASTMetric
                          label="Return statements"
                          value={astMetrics.returnCount}
                          icon={Code2}
                        />
                        <ASTMetric
                          label="Imports"
                          value={astMetrics.importCount}
                          icon={Package}
                        />
                        <ASTMetric
                          label="Exports"
                          value={astMetrics.exportCount}
                          icon={Package}
                        />
                        <ASTMetric
                          label="Try/catch blocks"
                          value={astMetrics.tryCatchCount}
                          icon={Activity}
                        />
                        <ASTMetric
                          label="Catch clauses"
                          value={astMetrics.catchClauseCount}
                          icon={Activity}
                        />
                        <ASTMetric
                          label="Switch cases"
                          value={astMetrics.switchCaseCount}
                          icon={GitCommitHorizontal}
                        />
                      </div>

                      <div className="history-ast-function-analysis">
                        <div className="history-ast-function-heading">
                          <div>
                            <span>FUNCTION-LEVEL METRICS</span>
                            <h3>Function Complexity</h3>
                          </div>
                          <FunctionSquare size={19} />
                        </div>

                        <div className="history-ast-grid">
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
                            label="Total parameters"
                            value={astMetrics.totalParameters}
                            icon={GitCommitHorizontal}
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
                        </div>

                        <div className="history-ast-chart-card">
                          <div className="history-ast-chart-heading">
                            <div>
                              <strong>Complexity Distribution</strong>
                              <p>Individual function complexity comparison</p>
                            </div>
                            <span>{functionDetails.length} functions</span>
                          </div>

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
                                  content={<HistoryComplexityTooltip />}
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
                            <div className="history-ast-chart-empty">
                              <FunctionSquare size={25} />
                              <p>
                                Individual function details are not available
                                for this saved record.
                              </p>
                            </div>
                          )}
                        </div>

                        {functionDetails.length > 0 && (
                          <div className="history-ast-function-list">
                            {functionDetails.map((item, index) => (
                              <div
                                className="history-ast-function-item"
                                key={`${item.name}-${index}`}
                              >
                                <div>
                                  <strong>{item.name}</strong>
                                  <span>
                                    {item.parameterCount} parameters ·{" "}
                                    {item.decisionPoints} decision points
                                  </span>
                                </div>
                                <div className="history-ast-function-score">
                                  <strong>{item.complexity}</strong>
                                  <span>{item.complexityLevel}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <p className="history-ast-note">
                        AST metrics are derived from parsed syntax. Cyclomatic
                        complexity measures decision paths, while individual
                        function complexity is calculated separately.
                      </p>
                    </section>
                  )}

                  {ast?.available === false && (
                    <div className="history-ast-unavailable">
                      <Activity size={17} />
                      <p>
                        {ast.message ||
                          "AST analysis is unavailable for this record."}
                      </p>
                    </div>
                  )}

                  {selectedRecord.analyzedCode && (
                    <div className="history-code-section">
                      <h3>Transformed code</h3>
                      <pre>{selectedRecord.analyzedCode}</pre>
                    </div>
                  )}

                  {detailAnalysis?.recommendations?.length > 0 && (
                    <div className="history-detail-recommendations">
                      <h3>Recommendations</h3>
                      {detailAnalysis.recommendations.map(
                        (recommendation, index) => (
                          <p key={`${recommendation}-${index}`}>
                            {index + 1}. {recommendation}
                          </p>
                        ),
                      )}
                    </div>
                  )}

                  {selectedRecord.humanization && (
                    <div className="history-detail-recommendations">
                      <h3>Humanization details</h3>
                      <pre>
                        {JSON.stringify(selectedRecord.humanization, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )
            )}
          </section>
        </div>
      )}
    </main>
  );
};

export default History;
