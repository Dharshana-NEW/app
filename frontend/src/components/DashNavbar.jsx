import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { initials } from "@/utils/format";

export default function DashNavbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <nav
      className="glass-nav fixed-top"
      style={{ padding: "0.9rem 0" }}
      data-testid="dashboard-navbar"
    >
      <div className="container d-flex align-items-center justify-content-between">
        <Link to="/" className="brand-mark" data-testid="nav-brand">
          <i className="bi bi-stars dot" />
          AI Spotlight
        </Link>

        <div className="d-flex align-items-center gap-3">
          {user?.role === "ADMIN" && (
            <Link
              to="/admin"
              className="chip d-none d-md-inline-flex"
              data-testid="nav-admin-link"
            >
              <i className="bi bi-speedometer2" /> Admin
            </Link>
          )}
          {user?.role === "ADMIN" && (
            <Link
              to="/dashboard"
              className="chip d-none d-md-inline-flex"
              data-testid="nav-user-link"
            >
              <i className="bi bi-grid" /> Workspace
            </Link>
          )}
          <div className="d-flex align-items-center gap-2">
            <div
              className="d-flex align-items-center justify-content-center"
              style={{
                width: 38,
                height: 38,
                borderRadius: "50%",
                background: "var(--surface-2)",
                border: "1px solid var(--border)",
                color: "var(--accent)",
                fontFamily: "var(--font-head)",
                fontWeight: 700,
                fontSize: "0.85rem",
              }}
            >
              {initials(user?.name || user?.email)}
            </div>
            <div className="d-none d-sm-block">
              <div className="text-heading" style={{ fontSize: "0.85rem", fontWeight: 600 }}>
                {user?.name}
              </div>
              <div className="text-muted-2" style={{ fontSize: "0.7rem" }}>
                {user?.role}
              </div>
            </div>
          </div>
          <button className="btn-ghost" onClick={handleLogout} data-testid="logout-button">
            <i className="bi bi-box-arrow-right me-1" /> Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
