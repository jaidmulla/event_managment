import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";

const LockMiniIcon = () => (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{ width: 12, height: 12, flexShrink: 0 }}
  >
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@tranceevents.com");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Please fill in both email and password.");
      return;
    }
    setError(null);
    navigate("/workspace-8f4c2e71");
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        width: "100%",
        backgroundColor: "#1E2630",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 16px",
        fontFamily: 'Inter, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        boxSizing: "border-box",
      }}
    >
      <div style={{ width: "100%", maxWidth: 460, boxSizing: "border-box" }}>
        <div style={{ marginBottom: 14 }}>
          <Link
            to="/"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              color: "rgba(255,255,255,0.68)",
              fontSize: 13,
              textDecoration: "none",
            }}
          >
            <span>←</span>
            <span>Back to Website</span>
          </Link>
        </div>

        <div
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 8,
            padding: "36px 40px 40px",
            boxShadow: "0 24px 60px rgba(0, 0, 0, 0.38)",
            boxSizing: "border-box",
          }}
        >
          <div style={{ textAlign: "center", marginBottom: 22 }}>
            <img
              src="/Trance%20Event%20crown%20logo.png"
              alt="Trance Event"
              style={{
                height: 62,
                width: "auto",
                maxWidth: 200,
                objectFit: "contain",
                margin: "0 auto 14px",
                display: "block",
              }}
            />
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                backgroundColor: "#F07816",
                color: "#FFFFFF",
                fontSize: 10,
                fontWeight: 700,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                padding: "5px 12px",
                borderRadius: 4,
              }}
            >
              <LockMiniIcon />
              <span>Admin Workspace</span>
            </div>
          </div>

          <h1
            style={{
              margin: "0 0 8px",
              fontSize: 28,
              fontWeight: 600,
              color: "#1F2937",
              letterSpacing: "-0.02em",
              lineHeight: 1.2,
            }}
          >
            Sign in to manage
          </h1>

          <p
            style={{
              margin: "0 0 24px",
              fontSize: 13.5,
              lineHeight: 1.55,
              color: "#6B7280",
            }}
          >
            Authorized team members only. Manage services, events, banners, and customer inquiries.
          </p>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div>
              <label
                htmlFor="admin-email"
                style={{
                  display: "block",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#1F2937",
                  marginBottom: 7,
                }}
              >
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@tranceevents.com"
                style={{
                  width: "100%",
                  padding: "11px 13px",
                  fontSize: 14,
                  color: "#111827",
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #D1D5DB",
                  borderRadius: 6,
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                style={{
                  display: "block",
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: "#1F2937",
                  marginBottom: 7,
                }}
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                style={{
                  width: "100%",
                  padding: "11px 13px",
                  fontSize: 14,
                  color: "#111827",
                  backgroundColor: "#FFFFFF",
                  border: "1px solid #D1D5DB",
                  borderRadius: 6,
                  outline: "none",
                  boxSizing: "border-box",
                }}
              />
            </div>

            {error && (
              <div
                style={{
                  fontSize: 12.5,
                  color: "#B91C1C",
                  backgroundColor: "#FEF2F2",
                  border: "1px solid #FECACA",
                  borderRadius: 6,
                  padding: "8px 12px",
                }}
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              style={{
                marginTop: 6,
                width: "100%",
                padding: "13px 18px",
                backgroundColor: "#262B36",
                color: "#FFFFFF",
                fontSize: 14,
                fontWeight: 600,
                border: "none",
                borderRadius: 10,
                cursor: "pointer",
              }}
            >
              Sign In
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}

export default AdminLoginPage;
