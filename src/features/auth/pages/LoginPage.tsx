import { useState } from "react";
import { Eye, EyeOff, Lock, Mail, ShieldCheck } from "lucide-react";
import { Navigate, useNavigate } from "react-router-dom";

import { loginAdmin } from "../api/auth.api";
import { useAuth } from "../context/useAuth";
import { useSystemConfig } from "../../settings/context/useSystemConfig";

export default function LoginPage() {
  const navigate = useNavigate();
  const { isAuthenticated, login, getDefaultRoute } = useAuth();
  const { systemConfig } = useSystemConfig();

  const brandName = systemConfig.system_name?.trim() || "SynTime";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (isAuthenticated) {
    return <Navigate to={getDefaultRoute()} replace />;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setIsLoading(true);
    setError(null);

    try {
      const result = await loginAdmin({
        email,
        password,
      });

      const permissions = result.data.user.permissions ?? [];

      if (permissions.length === 0) {
        setError("This account does not have workspace permissions assigned.");
        return;
      }

      login(result.data.token, result.data.user);

      navigate(getDefaultRoute(result.data.user), {
        replace: true,
      });
    } catch (error: unknown) {
      const errorMessage =
        typeof error === "object" &&
        error !== null &&
        "response" in error &&
        typeof error.response === "object" &&
        error.response !== null &&
        "data" in error.response &&
        typeof error.response.data === "object" &&
        error.response.data !== null &&
        "message" in error.response.data &&
        typeof error.response.data.message === "string"
          ? error.response.data.message
          : "Login failed. Please try again.";

      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-brand">
          <div className="login-logo">
            <ShieldCheck size={22} />
          </div>
          <div>
            <span className="page-eyebrow">Admin Workspace</span>
            <h1>{brandName}</h1>
          </div>
        </div>

        <p className="login-subtitle">
          Sign in with your administrator or HR credentials to manage workforce attendance and payroll.
        </p>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Work Email</span>
            <div className="login-input-wrap">
              <Mail size={16} />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@syntime.local"
                autoComplete="email"
                required
              />
            </div>
          </label>

          <label className="form-field">
            <span>Password</span>
            <div className="login-input-wrap">
              <Lock size={16} />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="login-toggle-password"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          {error && (
            <div className="error-banner" role="alert">
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="primary-button login-submit-button"
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </section>
    </main>
  );
}
