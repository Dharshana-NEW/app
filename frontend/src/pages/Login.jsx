import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email || !password) {
      setError("Please enter your email and password");
      return;
    }
    setLoading(true);
    const res = await login(email, password);
    setLoading(false);
    if (res.ok) {
      navigate(res.user.role === "ADMIN" ? "/admin" : "/dashboard");
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="auth-shell">
      <div className="w-100" style={{ maxWidth: 440 }}>
        <div className="text-center mb-4">
          <Link to="/" className="brand-mark justify-content-center mb-3">
            <i className="bi bi-stars dot" /> AI Spotlight
          </Link>
          <h2 className="mb-1">Welcome back</h2>
          <p className="text-body">Log in to continue your AI journey</p>
        </div>

        <div className="spot-card p-4 p-sm-5">
          <form onSubmit={submit} data-testid="login-form">
            {error && (
              <div
                className="mb-3 p-3"
                style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 12, color: "#fca5a5", fontSize: "0.85rem" }}
                data-testid="login-error"
              >
                <i className="bi bi-exclamation-circle me-2" />{error}
              </div>
            )}
            <label className="mono-label d-block mb-2">Email</label>
            <input
              type="email"
              className="spot-input mb-3"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              data-testid="email-input"
            />
            <label className="mono-label d-block mb-2">Password</label>
            <input
              type="password"
              className="spot-input mb-4"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              data-testid="password-input"
            />
            <button type="submit" className="btn-spot w-100" disabled={loading} data-testid="submit-auth-button">
              {loading ? <><span className="spinner-border spinner-border-sm me-2" /> Logging in…</> : <>Log In <i className="bi bi-arrow-right ms-1" /></>}
            </button>
          </form>
        </div>

        <p className="text-center text-body mt-4">
          Don't have an account?{" "}
          <Link to="/signup" className="text-accent" data-testid="go-to-signup">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
