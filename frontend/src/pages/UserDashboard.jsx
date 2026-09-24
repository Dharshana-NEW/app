import React, { useEffect, useMemo, useState } from "react";
import DashNavbar from "@/components/DashNavbar";
import client from "@/api/client";
import { useAuth } from "@/context/AuthContext";
import { formatDuration, formatDateTime, initials } from "@/utils/format";

const TYPE_FILTERS = [
  { key: "all", label: "All", icon: "bi-grid" },
  { key: "article", label: "Articles", icon: "bi-file-text" },
  { key: "tool", label: "Tools", icon: "bi-tools" },
  { key: "learning", label: "Learning", icon: "bi-mortarboard" },
];

export default function UserDashboard() {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [resources, setResources] = useState([]);
  const [type, setType] = useState("all");
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState(null);
  const [bookmarks, setBookmarks] = useState(() => JSON.parse(localStorage.getItem("bookmarks") || "[]"));

  useEffect(() => {
    client.get("/user/profile").then((r) => setProfile(r.data)).catch(() => {});
    client.get("/user/resources").then((r) => setResources(r.data)).catch(() => {});
  }, []);

  const allTags = useMemo(() => {
    const s = new Set();
    resources.forEach((r) => r.tags?.forEach((t) => s.add(t)));
    return Array.from(s);
  }, [resources]);

  const filtered = useMemo(() => {
    return resources.filter((r) => {
      if (type !== "all" && r.type !== type) return false;
      if (activeTag && !r.tags?.includes(activeTag)) return false;
      if (query && !(`${r.title} ${r.description}`.toLowerCase().includes(query.toLowerCase()))) return false;
      return true;
    });
  }, [resources, type, activeTag, query]);

  const toggleBookmark = (id) => {
    const next = bookmarks.includes(id) ? bookmarks.filter((b) => b !== id) : [...bookmarks, id];
    setBookmarks(next);
    localStorage.setItem("bookmarks", JSON.stringify(next));
  };

  const stats = profile?.stats;

  return (
    <div className="dash-shell">
      <DashNavbar />
      <div className="container py-4">
        {/* Welcome */}
        <div className="mb-4" data-testid="user-welcome">
          <div className="mono-label mb-1">User Workspace</div>
          <h2 className="mb-1">Welcome back, {user?.name?.split(" ")[0] || "Explorer"} 👋</h2>
          <p className="text-body mb-0">Your curated hub of AI knowledge, tools and learning.</p>
        </div>

        <div className="row g-4">
          {/* Profile */}
          <div className="col-lg-4">
            <div className="spot-card p-4 h-100" data-testid="user-profile-card">
              <div className="d-flex align-items-center gap-3 mb-4">
                <div
                  className="d-flex align-items-center justify-content-center"
                  style={{ width: 60, height: 60, borderRadius: 16, background: "rgba(255,107,53,0.12)", color: "var(--accent)", fontFamily: "var(--font-head)", fontWeight: 700, fontSize: "1.4rem" }}
                >
                  {initials(user?.name || user?.email)}
                </div>
                <div>
                  <h4 className="mb-1">{user?.name}</h4>
                  <span className={`role-pill ${user?.role === "ADMIN" ? "role-admin" : "role-user"}`}>{user?.role}</span>
                </div>
              </div>

              <div className="mb-3">
                <div className="mono-label mb-1">Email</div>
                <div className="text-heading" style={{ fontSize: "0.9rem", wordBreak: "break-all" }}>{user?.email}</div>
              </div>

              <div className="divider-line my-3" />

              <div className="row g-3">
                <div className="col-6">
                  <div className="mono-label mb-1">Total Logins</div>
                  <div className="kpi-value" style={{ fontSize: "1.4rem" }} data-testid="stat-total-logins">
                    {stats?.totalLogins ?? "—"}
                  </div>
                </div>
                <div className="col-6">
                  <div className="mono-label mb-1">Time on Site</div>
                  <div className="kpi-value" style={{ fontSize: "1.4rem" }} data-testid="stat-total-time">
                    {stats ? formatDuration(stats.totalDurationSeconds) : "—"}
                  </div>
                </div>
                <div className="col-12">
                  <div className="mono-label mb-1">Last Login</div>
                  <div className="text-heading" style={{ fontSize: "0.9rem" }}>
                    {stats ? formatDateTime(stats.lastLogin) : "—"}
                  </div>
                </div>
              </div>

              <div className="divider-line my-3" />
              <div className="mono-label mb-2">Bookmarks</div>
              <div className="text-heading" style={{ fontSize: "0.9rem" }}>
                {bookmarks.length} saved resource{bookmarks.length === 1 ? "" : "s"}
              </div>
            </div>
          </div>

          {/* Resources */}
          <div className="col-lg-8">
            <div className="spot-card p-4" data-testid="resources-hub">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
                <h4 className="mb-0">AI Resource Library</h4>
                <div className="position-relative" style={{ maxWidth: 260, width: "100%" }}>
                  <i className="bi bi-search position-absolute" style={{ left: 14, top: 12, color: "var(--muted)" }} />
                  <input
                    className="spot-input"
                    style={{ paddingLeft: 38 }}
                    placeholder="Search resources…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    data-testid="resource-search-input"
                  />
                </div>
              </div>

              <div className="d-flex flex-wrap gap-2 mb-3">
                {TYPE_FILTERS.map((f) => (
                  <button
                    key={f.key}
                    className={`chip ${type === f.key ? "active" : ""}`}
                    onClick={() => setType(f.key)}
                    data-testid={`filter-${f.key}`}
                    style={{ cursor: "pointer" }}
                  >
                    <i className={`bi ${f.icon}`} /> {f.label}
                  </button>
                ))}
              </div>

              {allTags.length > 0 && (
                <div className="d-flex flex-wrap gap-2 mb-4">
                  {allTags.map((t) => (
                    <button
                      key={t}
                      className={`chip-tag ${activeTag === t ? "active" : ""}`}
                      onClick={() => setActiveTag(activeTag === t ? null : t)}
                      data-testid="resource-filter-badge"
                      style={{ cursor: "pointer", opacity: activeTag && activeTag !== t ? 0.5 : 1 }}
                    >
                      #{t}
                    </button>
                  ))}
                </div>
              )}

              <div className="row g-3" data-testid="resource-list">
                {filtered.length === 0 && (
                  <div className="col-12 text-center text-muted-2 py-4">No resources match your filters.</div>
                )}
                {filtered.map((r) => (
                  <div className="col-md-6" key={r.id}>
                    <div className="spot-card h-100 p-3" style={{ borderRadius: 14 }}>
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <span className="chip-tag text-uppercase">{r.type}</span>
                        <button
                          className="btn p-0"
                          onClick={() => toggleBookmark(r.id)}
                          style={{ color: bookmarks.includes(r.id) ? "var(--accent)" : "var(--muted)", background: "none", border: "none" }}
                          data-testid={`bookmark-${r.id}`}
                          title="Bookmark"
                        >
                          <i className={`bi ${bookmarks.includes(r.id) ? "bi-bookmark-fill" : "bi-bookmark"}`} />
                        </button>
                      </div>
                      <h5 className="mb-2" style={{ fontSize: "1rem" }}>{r.title}</h5>
                      <p className="text-body mb-3" style={{ fontSize: "0.85rem" }}>{r.description}</p>
                      <div className="d-flex justify-content-between align-items-center">
                        <div className="d-flex gap-2">
                          {r.readTime && <span className="text-muted-2" style={{ fontSize: "0.72rem" }}><i className="bi bi-clock me-1" />{r.readTime}</span>}
                          {r.level && <span className="text-muted-2" style={{ fontSize: "0.72rem" }}><i className="bi bi-bar-chart me-1" />{r.level}</span>}
                        </div>
                        <a href={r.url} target="_blank" rel="noreferrer" className="text-accent" style={{ fontSize: "0.8rem" }}>
                          Open <i className="bi bi-box-arrow-up-right ms-1" />
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
