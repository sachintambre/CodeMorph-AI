import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  Activity,
  ArrowUpRight,
  BarChart3,
  Code2,
  FileCode2,
  History,
  LogOut,
  Settings,
  Sparkles,
  WandSparkles,
  Clock3,
  RefreshCw,
  CalendarDays,
  TrendingUp,
  Binary,
  Gauge,
  FunctionSquare,
  GitBranch,
  AlertTriangle,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { logout } from "../features/auth/authSlice";
import {
  fetchDashboardStats,
  setSelectedRange,
} from "../features/dashboard/dashboardSlice";
import "../styles/Dashboard.css";

const complexityColors = {
  Low: "#27ae80",
  Moderate: "#e6a23c",
  High: "#e05d6f",
};

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { stats, status, error, selectedRange } = useSelector(
    (state) => state.dashboard,
  );

  useEffect(() => {
    dispatch(fetchDashboardStats(selectedRange));
  }, [dispatch, selectedRange]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login", { replace: true });
  };

  const handleRangeChange = (event) => {
    dispatch(setSelectedRange(event.target.value));
  };

  const navigationItems = [
    { label: "Overview", icon: BarChart3, path: "/" },
    { label: "Code Editor", icon: FileCode2, path: "/editor" },
    { label: "History", icon: History, path: "/history" },
    { label: "Settings", icon: Settings, path: "/settings" },
  ];

  const features = [
    {
      title: "Code Analysis",
      description:
        "Identify code quality issues, complexity, and improvement opportunities.",
      icon: Code2,
      label: "ANALYZE",
      path: "/editor",
    },
    {
      title: "Code Humanizer",
      description: "Explore code transformation and improve readability.",
      icon: WandSparkles,
      label: "TRANSFORM",
      path: "/editor",
    },
    {
      title: "Analysis History",
      description: "Review your previous code analysis and saved results.",
      icon: History,
      label: "EXPLORE",
      path: "/history",
    },
  ];

  const activityChartData = [
    {
      activity: "Code Analysis",
      count: stats.analysisCount || 0,
    },
    {
      activity: "Humanization",
      count: stats.humanizationCount || 0,
    },
  ];

  const dailyActivityData = (stats.dailyActivity || []).map((item) => {
    const [year, month, day] = item.date.split("-");

    return {
      ...item,
      displayDate: new Date(
        Number(year),
        Number(month) - 1,
        Number(day),
      ).toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
      }),
    };
  });

  const astInsights = stats.astInsights || {};
  const functionComplexity = astInsights.functionComplexity || [];
  const distribution = astInsights.complexityDistribution || {
    low: 0,
    moderate: 0,
    high: 0,
  };

  const complexityDistributionData = [
    { name: "Low", value: distribution.low || 0 },
    { name: "Moderate", value: distribution.moderate || 0 },
    { name: "High", value: distribution.high || 0 },
  ].filter((item) => item.value > 0);

  const hasAstData = (astInsights.totalFunctions || 0) > 0;
  const hasActivity = stats.totalRecords > 0;

  const formatDate = (date) => {
    if (!date) return "Date unavailable";

    return new Date(date).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const formatAction = (action) => {
    if (action === "analyze") return "Code analysis";
    if (action === "humanize") return "Code humanization";
    if (action === "both") return "Analysis and humanization";
    return "Code activity";
  };

  const formatComplexityLevel = (level) => {
    if (!level) return "Low";
    return level.charAt(0).toUpperCase() + level.slice(1).toLowerCase();
  };

  return (
    <div className="dashboard-layout">
      <aside className="dashboard-sidebar">
        <div className="dashboard-brand">
          <div className="dashboard-brand-icon">
            <Code2 size={22} />
          </div>
          <span>
            CodeMorph <strong>AI</strong>
          </span>
        </div>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="dashboard-navigation">
          {navigationItems.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`dashboard-nav-item ${item.path === "/" ? "active" : ""}`}
                onClick={() => navigate(item.path)}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-status">
            <span className="status-indicator" />
            <span>Workspace operational</span>
          </div>

          <button className="dashboard-logout" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <span className="topbar-breadcrumb">Workspace / Overview</span>
          </div>

          <div className="dashboard-user">
            <div className="dashboard-user-avatar">
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </div>
            <div className="dashboard-user-info">
              <span>{user?.name || "Developer"}</span>
              <small>Developer account</small>
            </div>
          </div>
        </header>

        <div className="dashboard-content">
          <section className="dashboard-welcome">
            <div>
              <span className="dashboard-eyebrow">
                <Sparkles size={15} />
                INTELLIGENT DEVELOPMENT WORKSPACE
              </span>

              <h1>
                Welcome back,{" "}
                <span>{user?.name?.split(" ")[0] || "Developer"}</span>
              </h1>

              <p>
                Analyze, understand, and improve your code with your intelligent
                development workspace.
              </p>
            </div>

            <button
              className="primary-dashboard-button"
              onClick={() => navigate("/editor")}
            >
              Open Code Editor
              <ArrowUpRight size={18} />
            </button>
          </section>

          <section className="dashboard-metrics">
            <article className="metric-card">
              <div className="metric-icon purple">
                <Activity size={21} />
              </div>
              <span className="metric-label">Total Code Analyses</span>
              <h2>{status === "loading" ? "..." : stats.analysisCount}</h2>
              <p>Completed analysis records</p>
            </article>

            <article className="metric-card">
              <div className="metric-icon blue">
                <WandSparkles size={21} />
              </div>
              <span className="metric-label">Humanizations</span>
              <h2>{status === "loading" ? "..." : stats.humanizationCount}</h2>
              <p>Successful transformations</p>
            </article>

            <article className="metric-card">
              <div className="metric-icon green">
                <History size={21} />
              </div>
              <span className="metric-label">Saved Activities</span>
              <h2>{status === "loading" ? "..." : stats.totalRecords}</h2>
              <p>Total records in your history</p>
            </article>
          </section>

          <section className="dashboard-section">
            <div className="section-heading analytics-heading">
              <div>
                <span className="section-kicker">ACTIVITY OVERVIEW</span>
                <h2>Activity Analytics</h2>
                <p>Compare your completed code operations.</p>
              </div>

              <div className="analytics-range-control">
                <CalendarDays size={17} />
                <select
                  value={selectedRange}
                  onChange={handleRangeChange}
                  aria-label="Filter dashboard by date range"
                  disabled={status === "loading"}
                >
                  <option value="7days">Last 7 days</option>
                  <option value="30days">Last 30 days</option>
                  <option value="90days">Last 90 days</option>
                  <option value="all">All time</option>
                </select>
              </div>
            </div>

            <div className="dashboard-analytics-panel">
              {status === "loading" ? (
                <div className="dashboard-empty-state">
                  Loading activity analytics...
                </div>
              ) : hasActivity ? (
                <>
                  <div className="analytics-summary">
                    <div>
                      <span>Total operations</span>
                      <strong>{stats.totalRecords}</strong>
                    </div>
                    <div>
                      <span>Analysis share</span>
                      <strong>
                        {stats.totalRecords
                          ? `${Math.round(
                              (stats.analysisCount / stats.totalRecords) * 100,
                            )}%`
                          : "0%"}
                      </strong>
                    </div>
                    <div>
                      <span>Humanization share</span>
                      <strong>
                        {stats.totalRecords
                          ? `${Math.round(
                              (stats.humanizationCount / stats.totalRecords) *
                                100,
                            )}%`
                          : "0%"}
                      </strong>
                    </div>
                  </div>

                  <div className="dashboard-chart-container">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={activityChartData}
                        margin={{
                          top: 15,
                          right: 15,
                          left: -15,
                          bottom: 5,
                        }}
                        barCategoryGap="35%"
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          stroke="#ececf2"
                        />
                        <XAxis
                          dataKey="activity"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#85899a", fontSize: 11 }}
                          dy={10}
                        />
                        <YAxis
                          allowDecimals={false}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#9295a4", fontSize: 11 }}
                        />
                        <Tooltip
                          cursor={{ fill: "#f7f5ff" }}
                          contentStyle={{
                            border: "1px solid #e9e6f8",
                            borderRadius: "9px",
                            fontSize: "12px",
                          }}
                        />
                        <Bar
                          dataKey="count"
                          name="Completed operations"
                          fill="#8069e8"
                          radius={[7, 7, 0, 0]}
                          maxBarSize={85}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="daily-trend-heading">
                    <div>
                      <span className="section-kicker">DAILY PERFORMANCE</span>
                      <h3>
                        <TrendingUp size={19} />
                        Daily Activity Trend
                      </h3>
                      <p>Track your coding activity over time.</p>
                    </div>
                  </div>

                  {dailyActivityData.length > 0 ? (
                    <div className="dashboard-trend-chart-container">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart
                          data={dailyActivityData}
                          margin={{
                            top: 15,
                            right: 20,
                            left: -15,
                            bottom: 5,
                          }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                            stroke="#ececf2"
                          />
                          <XAxis
                            dataKey="displayDate"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#85899a", fontSize: 11 }}
                            minTickGap={25}
                          />
                          <YAxis
                            allowDecimals={false}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#9295a4", fontSize: 11 }}
                          />
                          <Tooltip
                            contentStyle={{
                              border: "1px solid #e9e6f8",
                              borderRadius: "9px",
                              fontSize: "12px",
                            }}
                            labelStyle={{
                              color: "#303347",
                              fontWeight: 700,
                              marginBottom: 5,
                            }}
                          />
                          <Legend
                            verticalAlign="top"
                            align="right"
                            height={35}
                            wrapperStyle={{
                              fontSize: "11px",
                              color: "#777b8d",
                            }}
                          />
                          <Line
                            type="monotone"
                            dataKey="analysisCount"
                            name="Code analyses"
                            stroke="#8069e8"
                            strokeWidth={3}
                            dot={{
                              r: 4,
                              fill: "#8069e8",
                              strokeWidth: 2,
                              stroke: "#ffffff",
                            }}
                            activeDot={{ r: 6 }}
                          />
                          <Line
                            type="monotone"
                            dataKey="humanizationCount"
                            name="Humanizations"
                            stroke="#3498db"
                            strokeWidth={3}
                            dot={{
                              r: 4,
                              fill: "#3498db",
                              strokeWidth: 2,
                              stroke: "#ffffff",
                            }}
                            activeDot={{ r: 6 }}
                          />
                          <Line
                            type="monotone"
                            dataKey="totalCount"
                            name="Total operations"
                            stroke="#27ae80"
                            strokeWidth={3}
                            dot={{
                              r: 4,
                              fill: "#27ae80",
                              strokeWidth: 2,
                              stroke: "#ffffff",
                            }}
                            activeDot={{ r: 6 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="dashboard-trend-empty">
                      No daily activity data is available for this period.
                    </div>
                  )}
                </>
              ) : (
                <div className="dashboard-empty-state">
                  <BarChart3 size={28} />
                  <h3>No analytics available yet</h3>
                  <p>
                    Complete a code analysis or humanization to see your
                    activity statistics here.
                  </p>
                  <button onClick={() => navigate("/editor")}>
                    Start analyzing
                    <ArrowUpRight size={17} />
                  </button>
                </div>
              )}
            </div>
          </section>

          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">CODE INTELLIGENCE</span>
                <h2>AST Code Intelligence</h2>
                <p>
                  Structural insights and function-level complexity from your
                  saved Babel AST analyses.
                </p>
              </div>
              <div className="ast-dashboard-badge">
                <Binary size={16} />
                BABEL AST
              </div>
            </div>

            {status === "loading" ? (
              <div className="dashboard-ast-empty">
                Loading AST intelligence...
              </div>
            ) : hasAstData ? (
              <>
                <div className="dashboard-ast-metrics">
                  <article className="dashboard-ast-metric">
                    <div className="ast-metric-icon purple">
                      <FileCode2 size={20} />
                    </div>
                    <span>AST records</span>
                    <strong>{astInsights.analyzedRecords || 0}</strong>
                    <small>Parsed code files</small>
                  </article>

                  <article className="dashboard-ast-metric">
                    <div className="ast-metric-icon blue">
                      <FunctionSquare size={20} />
                    </div>
                    <span>Functions analyzed</span>
                    <strong>{astInsights.totalFunctions || 0}</strong>
                    <small>Across saved records</small>
                  </article>

                  <article className="dashboard-ast-metric">
                    <div className="ast-metric-icon green">
                      <Gauge size={20} />
                    </div>
                    <span>Average complexity</span>
                    <strong>
                      {astInsights.averageComplexity?.toFixed(2) || "0.00"}
                    </strong>
                    <small>Per analyzed function</small>
                  </article>

                  <article className="dashboard-ast-metric">
                    <div className="ast-metric-icon orange">
                      <TrendingUp size={20} />
                    </div>
                    <span>Maximum complexity</span>
                    <strong>{astInsights.maximumComplexity || 0}</strong>
                    <small>Highest function score</small>
                  </article>
                </div>

                <div className="dashboard-ast-grid">
                  <article className="dashboard-ast-panel">
                    <div className="dashboard-ast-panel-heading">
                      <div>
                        <h3>Complexity distribution</h3>
                        <p>Functions grouped by complexity level.</p>
                      </div>
                    </div>

                    {complexityDistributionData.length > 0 ? (
                      <>
                        <div className="dashboard-ast-pie">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie
                                data={complexityDistributionData}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                innerRadius={64}
                                outerRadius={94}
                                paddingAngle={4}
                                stroke="none"
                              >
                                {complexityDistributionData.map((item) => (
                                  <Cell
                                    key={item.name}
                                    fill={complexityColors[item.name]}
                                  />
                                ))}
                              </Pie>
                              <Tooltip
                                contentStyle={{
                                  border: "1px solid #e9e6f8",
                                  borderRadius: "9px",
                                  fontSize: "12px",
                                }}
                              />
                            </PieChart>
                          </ResponsiveContainer>
                          <div className="dashboard-ast-pie-center">
                            <strong>{astInsights.totalFunctions}</strong>
                            <span>Functions</span>
                          </div>
                        </div>

                        <div className="dashboard-ast-legend">
                          {complexityDistributionData.map((item) => (
                            <div key={item.name}>
                              <span>
                                <i
                                  style={{
                                    background: complexityColors[item.name],
                                  }}
                                />
                                {item.name}
                              </span>
                              <strong>{item.value}</strong>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="dashboard-ast-empty">
                        No complexity distribution is available.
                      </div>
                    )}
                  </article>

                  <article className="dashboard-ast-panel">
                    <div className="dashboard-ast-panel-heading">
                      <div>
                        <h3>Most complex function</h3>
                        <p>Highest complexity found in your saved analyses.</p>
                      </div>
                      <AlertTriangle size={19} />
                    </div>

                    {astInsights.mostComplexFunction ? (
                      <div className="dashboard-ast-spotlight">
                        <div className="ast-spotlight-top">
                          <span>TOP COMPLEXITY</span>
                          <strong>
                            {astInsights.mostComplexFunction.complexityLevel}
                          </strong>
                        </div>

                        <h2>{astInsights.mostComplexFunction.name}</h2>

                        <p>{astInsights.mostComplexFunction.type}</p>

                        <div className="ast-spotlight-score">
                          <strong>
                            {astInsights.mostComplexFunction.complexity}
                          </strong>
                          <span>Complexity score</span>
                        </div>

                        <div className="ast-spotlight-details">
                          <div>
                            <span>Parameters</span>
                            <strong>
                              {astInsights.mostComplexFunction.parameterCount}
                            </strong>
                          </div>
                          <div>
                            <span>Decision points</span>
                            <strong>
                              {astInsights.mostComplexFunction.decisionPoints}
                            </strong>
                          </div>
                        </div>

                        <div className="ast-spotlight-source">
                          <span>Source record</span>
                          <strong>
                            {astInsights.mostComplexFunction.recordTitle}
                          </strong>
                          <small>
                            {astInsights.mostComplexFunction.language?.toUpperCase()}
                          </small>
                        </div>
                      </div>
                    ) : (
                      <div className="dashboard-ast-empty">
                        No function complexity data is available.
                      </div>
                    )}
                  </article>
                </div>

                <article className="dashboard-ast-chart-panel">
                  <div className="dashboard-ast-panel-heading">
                    <div>
                      <h3>Function complexity ranking</h3>
                      <p>Top 10 functions ordered by their complexity score.</p>
                    </div>
                    <GitBranch size={19} />
                  </div>

                  {functionComplexity.length > 0 ? (
                    <div className="dashboard-ast-bar-chart">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={functionComplexity}
                          layout="vertical"
                          margin={{
                            top: 5,
                            right: 25,
                            left: 15,
                            bottom: 5,
                          }}
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            horizontal={false}
                            stroke="#ececf2"
                          />
                          <XAxis
                            type="number"
                            allowDecimals={false}
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#85899a", fontSize: 11 }}
                          />
                          <YAxis
                            type="category"
                            dataKey="name"
                            width={115}
                            axisLine={false}
                            tickLine={false}
                            tick={{
                              fill: "#85899a",
                              fontSize: 11,
                            }}
                          />
                          <Tooltip
                            formatter={(value) => [value, "Complexity"]}
                            labelFormatter={(label) => `Function: ${label}`}
                            contentStyle={{
                              border: "1px solid #e9e6f8",
                              borderRadius: "9px",
                              fontSize: "12px",
                            }}
                          />
                          <Bar
                            dataKey="complexity"
                            name="Complexity"
                            radius={[0, 6, 6, 0]}
                            maxBarSize={25}
                          >
                            {functionComplexity.map((item, index) => (
                              <Cell
                                key={`${item.name}-${index}`}
                                fill={
                                  complexityColors[
                                    formatComplexityLevel(item.complexityLevel)
                                  ] || "#8069e8"
                                }
                              />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="dashboard-ast-empty">
                      No function ranking data is available.
                    </div>
                  )}

                  <div className="dashboard-ast-function-list">
                    {functionComplexity.map((item, index) => (
                      <div
                        className="dashboard-ast-function-row"
                        key={`${item.name}-${item.recordTitle}-${index}`}
                      >
                        <div className="ast-function-rank">{index + 1}</div>
                        <div className="ast-function-info">
                          <strong>{item.name}</strong>
                          <span>
                            {item.recordTitle} · {item.language?.toUpperCase()}
                          </span>
                        </div>
                        <div className="ast-function-meta">
                          <strong>{item.complexity}</strong>
                          <span>Complexity</span>
                        </div>
                        <span
                          className={`ast-complexity-label ${formatComplexityLevel(
                            item.complexityLevel,
                          ).toLowerCase()}`}
                        >
                          {formatComplexityLevel(item.complexityLevel)}
                        </span>
                      </div>
                    ))}
                  </div>
                </article>
              </>
            ) : (
              <div className="dashboard-ast-empty">
                <Binary size={30} />
                <h3>No AST insights available yet</h3>
                <p>
                  Run a JavaScript or TypeScript code analysis to populate
                  function-level complexity insights here.
                </p>
                <button onClick={() => navigate("/editor")}>
                  Analyze code
                  <ArrowUpRight size={17} />
                </button>
              </div>
            )}
          </section>

          {error && (
            <div className="dashboard-bottom-panel">
              <div className="bottom-panel-icon">
                <RefreshCw size={22} />
              </div>
              <div>
                <h3>Unable to load dashboard statistics</h3>
                <p>{error}</p>
              </div>
              <button
                onClick={() => dispatch(fetchDashboardStats(selectedRange))}
              >
                Retry
                <RefreshCw size={17} />
              </button>
            </div>
          )}

          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">YOUR WORKSPACE</span>
                <h2>Development tools</h2>
                <p>Choose a tool to continue working on your code.</p>
              </div>
            </div>

            <div className="dashboard-feature-grid">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <article
                    className="dashboard-feature-card"
                    key={feature.title}
                  >
                    <div className="feature-card-top">
                      <div className="feature-icon">
                        <Icon size={23} />
                      </div>
                      <span className="feature-label">{feature.label}</span>
                    </div>

                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>

                    <button
                      className="feature-action"
                      onClick={() => navigate(feature.path)}
                    >
                      Open tool
                      <ArrowUpRight size={17} />
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">YOUR ACTIVITY</span>
                <h2>Recent activity</h2>
                <p>Your latest saved code operations.</p>
              </div>

              <button
                className="feature-action"
                onClick={() => navigate("/history")}
              >
                View all
                <ArrowUpRight size={17} />
              </button>
            </div>

            <div className="dashboard-activity-panel">
              {status === "loading" ? (
                <p className="dashboard-empty-state">
                  Loading recent activity...
                </p>
              ) : stats.recentActivity.length > 0 ? (
                stats.recentActivity.map((item) => (
                  <div className="dashboard-activity-item" key={item._id}>
                    <div className="activity-item-icon">
                      <Code2 size={19} />
                    </div>

                    <div className="activity-item-details">
                      <h3>{item.title}</h3>
                      <p>
                        {formatAction(item.action)} ·{" "}
                        {item.language?.toUpperCase()}
                      </p>
                    </div>

                    <div className="activity-item-date">
                      <Clock3 size={14} />
                      <span>{formatDate(item.createdAt)}</span>
                    </div>

                    <button
                      className="activity-open-button"
                      onClick={() => navigate("/history")}
                      aria-label={`View ${item.title} in history`}
                    >
                      <ArrowUpRight size={17} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="dashboard-empty-state">
                  <History size={28} />
                  <h3>No activity yet</h3>
                  <p>
                    Your saved code analyses and humanizations will appear here.
                  </p>
                  <button onClick={() => navigate("/editor")}>
                    Start analyzing
                    <ArrowUpRight size={17} />
                  </button>
                </div>
              )}
            </div>
          </section>

          <section className="dashboard-section">
            <div className="section-heading">
              <div>
                <span className="section-kicker">LANGUAGE INSIGHTS</span>
                <h2>Programming languages</h2>
                <p>Languages used across your saved activities.</p>
              </div>
            </div>

            <div className="dashboard-language-panel">
              {status === "loading" ? (
                <p className="dashboard-empty-state">
                  Loading language statistics...
                </p>
              ) : stats.languageStats.length > 0 ? (
                stats.languageStats.map((item) => (
                  <div className="dashboard-language-item" key={item._id}>
                    <div>
                      <span>{item._id?.toUpperCase()}</span>
                      <strong>{item.count}</strong>
                    </div>
                    <div className="language-progress-track">
                      <div
                        className="language-progress-fill"
                        style={{
                          width: `${
                            (item.count / stats.languageStats[0].count) * 100
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ))
              ) : (
                <div className="dashboard-empty-state">
                  <Code2 size={28} />
                  <h3>No language data yet</h3>
                  <p>
                    Analyze code to start tracking your programming languages.
                  </p>
                </div>
              )}
            </div>
          </section>

          <section className="dashboard-bottom-panel">
            <div className="bottom-panel-icon">
              <Sparkles size={22} />
            </div>
            <div>
              <h3>Build better code, one improvement at a time.</h3>
              <p>
                Start with code analysis to discover opportunities to improve
                readability and maintainability.
              </p>
            </div>
            <button onClick={() => navigate("/editor")}>
              Get started
              <ArrowUpRight size={17} />
            </button>
          </section>

          <footer className="dashboard-footer">
            <span>CodeMorph AI</span>
            <span>Intelligent code workspace</span>
          </footer>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
