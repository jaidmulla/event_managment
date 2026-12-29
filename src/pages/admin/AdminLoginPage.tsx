import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const ShieldIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10" />
  </svg>
);

const ArrowLeftIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="m12 19-7-7 7-7" />
    <path d="M19 12H5" />
  </svg>
);

const LockIcon = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

const EyeIcon = ({ open }: { open: boolean }) => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {open ? (
      <>
        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ) : (
      <>
        <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
        <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
        <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
        <line x1="2" x2="22" y1="2" y2="22" />
      </>
    )}
  </svg>
);

export function AdminLoginPage() {
  const navigate = useNavigate();
  const { signIn } = useAuth();
  const [email, setEmail] = useState("admin@tranceevents.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setStatusMessage("Enter both email and password to continue.");
      return;
    }
    setStatusMessage(null);
    try {
      await signIn(email, password);
      navigate("/workspace-8f4c2e71");
    } catch (error) {
      setStatusMessage(error instanceof Error ? error.message : "Sign in failed. Please try again.");
    }
  };

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#172128] px-4 py-10 text-white">
      {/* Ambient orange glow */}
      <div
        className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full opacity-20 blur-3xl"
        style={{ background: "#F07816" }}
      />
      <div
        className="pointer-events-none absolute -bottom-32 -right-32 h-96 w-96 rounded-full opacity-15 blur-3xl"
        style={{ background: "#F07816" }}
      />

      <div className="relative z-10 w-full max-w-4xl">
        <Link
          to="/"
          className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-white/85 transition hover:border-[#F07816] hover:bg-[#F07816] hover:text-white"
        >
          <ArrowLeftIcon />
          Back to Website
        </Link>

        <div className="grid overflow-hidden rounded-3xl border border-white/10 bg-[#FAF6F0] text-[#172128] shadow-2xl md:grid-cols-12">
          {/* Left brand panel */}
          <div className="flex flex-col justify-between bg-gradient-to-br from-[#172128] via-[#1f2c36] to-[#2e1a0c] p-8 text-white md:col-span-5">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#F07816]/40 bg-[#F07816]/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FFB46E]">
                <ShieldIcon />
                Admin Workspace
              </div>
              <h2 className="mt-6 text-2xl font-medium leading-snug">
                Trance Events <span className="text-[#F07816]">Control Hub</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/70">
                Manage services, upcoming event calendars, hero banners, and incoming client
                inquiries from one place.
              </p>
            </div>

            <div className="mt-10 rounded-2xl border border-[#F07816]/30 bg-[#F07816]/10 p-4 text-xs leading-relaxed text-white/85">
              <p className="font-semibold uppercase tracking-[0.14em] text-[#FFB46E]">
                Local Preview Mode
              </p>
              <p className="mt-1 text-white/75">
                Firebase is not configured. Use local preview credentials for UI testing only.
              </p>
            </div>
          </div>

          {/* Right login form */}
          <div className="p-8 sm:p-10 md:col-span-7">
            <h1 className="text-2xl font-semibold tracking-tight text-[#172128]">
              Sign in to manage
            </h1>
            <p className="mt-1.5 text-sm text-[#172128]/65">
              Authorized team members only.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[#172128]/75"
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
                  className="w-full rounded-xl border border-[#172128]/15 bg-white px-4 py-3 text-sm text-[#172128] outline-none transition focus:border-[#F07816] focus:ring-2 focus:ring-[#F07816]/20"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.14em] text-[#172128]/75"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full rounded-xl border border-[#172128]/15 bg-white py-3 pl-4 pr-11 text-sm text-[#172128] outline-none transition focus:border-[#F07816] focus:ring-2 focus:ring-[#F07816]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#172128]/60 transition hover:bg-[#172128]/5 hover:text-[#F07816]"
                  >
                    <EyeIcon open={showPassword} />
                  </button>
                </div>
              </div>

              {statusMessage && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {statusMessage}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F07816] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#F07816]/25 transition hover:bg-[#D4660E] active:scale-[0.99]"
              >
                <LockIcon />
                Sign In
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}

export default AdminLoginPage;
