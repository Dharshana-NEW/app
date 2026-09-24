import React, { useEffect, useState, useCallback } from "react";
import DashNavbar from "@/components/DashNavbar";
import client from "@/api/client";
import { formatDuration, formatDateTime } from "@/utils/format";
import {
  ResponsiveContainer, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip,
} from "recharts";

const KPIS = [
  { key: "totalUsers", label: "Total Users", icon: "bi-people", color: "var(--accent)", bg: "rgba(255,107,53,0.12)" },
  { key: "activeUsers24h", label: "Active (24h)", icon: "bi-activity", color: "var(--success)", bg: "rgba(16,185,129,0.12)" },
  { key: "totalLogins", label: "Total Logins", icon: "bi-door-open", color: "var(--beam)", bg: "rgba(0,229,255,0.12)" },
  { key: "avgSession", label: "Avg Session", icon: "bi-hourglass-split", color: "var(--purple)", bg: "rgba(124,58,237,0.14)" },
];

const chartAxis = { stroke: "#58586a", fontSize: 11, fontFamily: "JetBrains Mono" };
const tooltipStyle = {
  background: "#15151e", border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 10, color: "#ebebf5", fontSize: 12,
};

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [dau, setDau] = useState([]);
  const [sessionTrend, setSessionTrend] = useState([]);

  const [rows, setRows] = useState([]);
  const [pageInfo, setPageInfo] = useState({ number: 0, totalPages: 1, totalElements: 0 });
  const [page, setPage] = useState(0);
  const [size] = useState(8);
  const [search, setSearch] = useState("");
  const [debounced, setDebounced] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [order, setOrder] = useState("desc");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    client.get("/admin/analytics/summary").then((r) => setSummary(r.data)).catch(() => {});
    client.get("/admin/analytics/dau?days=14").then((r) => setDau(r.data)).catch(() => {});
    client.get("/admin/analytics/session-trend?days=14").then((r) => setSessionTrend(r.data)).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(() => { setDebounced(search); setPage(0); }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const loadUsers = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, size, sortBy, order });
    if (debounced) params.append("search", debounced);
    client.get(`/admin/analytics/users?${params.toString()}`)
      .then((r) => {
        setRows(r.data.content);
        setPageInfo({ number: r.data.number, totalPages: r.data.totalPages, totalElements: r.data.totalElements });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, size, sortBy, order, debounced]);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  const toggleSort = (field) => {
    if (sortBy === field) {
      setOrder(order === "asc" ? "desc" : "asc");
    } else {
      setSortBy(field); setOrder("asc");
    }
    setPage(0);
  };

  const sortIcon = (field) => {
    if (sortBy !== field) return "bi-arrow-down-up";
    return order === "asc" ? "bi-sort-up" : "bi-sort-down";
  };

  const exportCsv = () => {
    const header = ["Name", "Email", "Role", "Last Login", "Last Logout", "Session Duration", "Total Logins", "Total Time", "Status"];
    const lines = rows.map((r) => [
      r.name, r.email, r.role,
      r.lastLogin ? new Date(r.lastLogin).toISOString() : "",
      r.lastLogout ? new Date(r.lastLogout).toISOString() : "",
      r.lastSessionSeconds ?? "", r.totalLogins, r.totalDurationSeconds,
      r.online ? "Online" : "Offline",
    ]);
    const csv = [header, ...lines].map((row) => row.map((c) => `"${String(c ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "user-analytics.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const kpiValue = (k) => {
    if (!summary) return "—";
    if (k === "avgSession") return formatDuration(summary.avgSessionSeconds);
    return summary[k];
  };

  return (
    <div className="dash-shell">
      <DashNavbar />
      <div className="container py-4">
        <div className="mb-4">
          <div className="mono-label mb-1">Admin Control Center</div>
          <h2 className="mb-1">User Analytics & Engagement</h2>
          <p className="text-body mb-0">Monitor sign-ins, session activity and platform usage in real time.</p>
        </div>

        {/* KPIs */}
        <div className="row g-3 mb-4" data-testid="admin-kpis">
          {KPIS.map((k) => (
            <div className="col-6 col-lg-3" key={k.key}>
              <div className="spot-card p-4 h-100">
                <div className="card-glow" />
                <div className="stat-icon mb-3" style={{ background: k.bg, color: k.color }}>
                  <i className={`bi ${k.icon}`} />
                </div>
                <div className="kpi-value" data-testid={`kpi-${k.key}`}>{kpiValue(k.key)}</div>
                <div className="mono-label mt-1">{k.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        <div className="row g-3 mb-4">
          <div className="col-lg-6">
            <div className="spot-card p-4 h-100" data-testid="admin-chart-dau">
              <h5 className="mb-1">Daily Active Users</h5>
              <p className="text-muted-2 mb-3" style={{ fontSize: "0.8rem" }}>Unique logins per day · last 14 days</p>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={dau}>
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="date" tick={chartAxis} tickFormatter={(d) => d?.slice(5)} />
                  <YAxis tick={chartAxis} allowDecimals={false} width={30} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Line type="monotone" dataKey="value" name="Active users" stroke="#FF6B35" strokeWidth={2.5} dot={{ r: 3, fill: "#FF6B35" }} activeDot={{ r: 5 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="spot-card p-4 h-100" data-testid="admin-chart-session-time">
              <h5 className="mb-1">Average Session Duration</h5>
              <p className="text-muted-2 mb-3" style={{ fontSize: "0.8rem" }}>Minutes per session · last 14 days</p>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={sessionTrend}>
                  <defs>
                    <linearGradient id="sess" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#00E5FF" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="#00E5FF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="date" tick={chartAxis} tickFormatter={(d) => d?.slice(5)} />
                  <YAxis tick={chartAxis} width={30} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v} min`, "Avg session"]} />
                  <Area type="monotone" dataKey="value" name="Avg minutes" stroke="#00E5FF" strokeWidth={2.5} fill="url(#sess)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="spot-card p-4">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
            <div>
              <h5 className="mb-0">User Activity Table</h5>
              <span className="text-muted-2" style={{ fontSize: "0.8rem" }}>{pageInfo.totalElements} users total</span>
            </div>
            <div className="d-flex gap-2 align-items-center">
              <div className="position-relative" style={{ maxWidth: 260, width: "100%" }}>
                <i className="bi bi-search position-absolute" style={{ left: 14, top: 12, color: "var(--muted)" }} />
                <input
                  className="spot-input"
                  style={{ paddingLeft: 38 }}
                  placeholder="Search name or email…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  data-testid="admin-table-search"
                />
              </div>
              <button className="btn-ghost" onClick={exportCsv} data-testid="export-csv-button" title="Export CSV">
                <i className="bi bi-download me-1" /> CSV
              </button>
            </div>
          </div>

          <div className="table-responsive">
            <table className="spot-table" data-testid="admin-users-table">
              <thead>
                <tr>
                  <th onClick={() => toggleSort("name")}>User <i className={`bi ${sortIcon("name")}`} /></th>
                  <th onClick={() => toggleSort("email")}>Email <i className={`bi ${sortIcon("email")}`} /></th>
                  <th onClick={() => toggleSort("role")}>Role <i className={`bi ${sortIcon("role")}`} /></th>
                  <th>Last Login</th>
                  <th>Last Logout</th>
                  <th>Session</th>
                  <th>Logins</th>
                  <th>Total Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {loading && (
                  <tr><td colSpan={9} className="text-center py-4"><span className="spinner-border spinner-border-sm me-2" /> Loading…</td></tr>
                )}
                {!loading && rows.length === 0 && (
                  <tr><td colSpan={9} className="text-center text-muted-2 py-4">No users found.</td></tr>
                )}
                {!loading && rows.map((r) => (
                  <tr key={r.userId} data-testid={`user-row-${r.userId}`}>
                    <td className="text-heading" style={{ fontWeight: 600 }}>{r.name}</td>
                    <td>{r.email}</td>
                    <td><span className={`role-pill ${r.role === "ADMIN" ? "role-admin" : "role-user"}`}>{r.role}</span></td>
                    <td>{formatDateTime(r.lastLogin)}</td>
                    <td>{formatDateTime(r.lastLogout)}</td>
                    <td>{formatDuration(r.lastSessionSeconds)}</td>
                    <td>{r.totalLogins}</td>
                    <td>{formatDuration(r.totalDurationSeconds)}</td>
                    <td>
                      {r.online
                        ? <span className="status-online"><span className="pulse-dot d-inline-block me-1" style={{ verticalAlign: "middle" }} />Online</span>
                        : <span className="status-offline">Offline</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="d-flex justify-content-between align-items-center mt-3">
            <span className="text-muted-2" style={{ fontSize: "0.8rem" }}>
              Page {pageInfo.number + 1} of {pageInfo.totalPages}
            </span>
            <div className="d-flex gap-2">
              <button
                className="btn-ghost"
                disabled={page <= 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                data-testid="prev-page-button"
                style={{ padding: "0.4rem 1rem", opacity: page <= 0 ? 0.4 : 1 }}
              >
                <i className="bi bi-chevron-left" />
              </button>
              <button
                className="btn-ghost"
                disabled={page >= pageInfo.totalPages - 1}
                onClick={() => setPage((p) => p + 1)}
                data-testid="next-page-button"
                style={{ padding: "0.4rem 1rem", opacity: page >= pageInfo.totalPages - 1 ? 0.4 : 1 }}
              >
                <i className="bi bi-chevron-right" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
