import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API_BASE } from "../config/api";

export default function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Registration failed");
        return;
      }

      navigate("/login");
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4
                 bg-slate-100 dark:bg-slate-900"
    >
      <div className="w-full max-w-md">
        {/* Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-800
                     rounded-2xl shadow-lg p-8
                     text-slate-800 dark:text-slate-100"
        >
          {/* Header */}
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold">
              Create your account
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Start building discipline today
            </p>
          </div>

          {/* Error */}
          {error && (
            <div
              className="mb-4 text-sm
                         text-red-700 dark:text-red-400
                         bg-red-50 dark:bg-red-900/20
                         border border-red-200 dark:border-red-800
                         rounded-lg px-3 py-2 text-center"
            >
              {error}
            </div>
          )}

          {/* Name */}
          <div className="mb-4">
            <label
              className="block text-sm font-medium mb-1
                         text-slate-700 dark:text-slate-300"
            >
              Name
            </label>
            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg
                         border border-slate-300 dark:border-slate-600
                         bg-white dark:bg-slate-900
                         text-slate-800 dark:text-slate-100
                         placeholder-slate-400 dark:placeholder-slate-500
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Email */}
          <div className="mb-4">
            <label
              className="block text-sm font-medium mb-1
                         text-slate-700 dark:text-slate-300"
            >
              Email
            </label>
            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg
                         border border-slate-300 dark:border-slate-600
                         bg-white dark:bg-slate-900
                         text-slate-800 dark:text-slate-100
                         placeholder-slate-400 dark:placeholder-slate-500
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {/* Password */}
          <div className="relative mb-6">
            <label
              htmlFor="register-password"
              className="block text-sm font-medium mb-1
                         text-slate-700 dark:text-slate-300"
            >
              Password
            </label>
            <input
              id="register-password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 pr-12 rounded-lg
                         border border-slate-300 dark:border-slate-600
                         bg-white dark:bg-slate-900
                         text-slate-800 dark:text-slate-100
                         placeholder-slate-400 dark:placeholder-slate-500
                         focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-3 top-[2.15rem] rounded-md p-1
                         text-slate-500 hover:text-slate-700
                         focus:outline-none focus:ring-2 focus:ring-blue-500
                         dark:text-slate-400 dark:hover:text-slate-200"
            >
              {showPassword ? (
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                  <path d="M3 3l18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 5.2A10.8 10.8 0 0 1 12 5c5.2 0 8.7 4.6 9.5 6-.3.6-1.3 2-2.8 3.3M6.2 6.3C3.9 7.8 2.7 9.7 2.5 11c.8 1.4 4.3 6 9.5 6 1 0 1.9-.2 2.7-.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                  <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
                  <circle cx="12" cy="12" r="2.5" stroke="currentColor" strokeWidth="1.7" />
                </svg>
              )}
            </button>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2.5 rounded-lg font-semibold text-white transition
              ${
                loading
                  ? "bg-blue-400 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
          >
            {loading ? "Creating account…" : "Register"}
          </button>

          {/* Footer */}
          <p
            className="mt-6 text-sm text-center
                       text-slate-600 dark:text-slate-400"
          >
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-blue-600 dark:text-blue-400
                         font-semibold hover:underline"
            >
              Login
            </Link>
          </p>
        </form>

        {/* Quote */}
        <p
          className="mt-6 text-xs text-center
                     text-slate-400 dark:text-slate-500"
        >
          “You don’t rise to the level of your goals. You fall to the level of your systems.”
        </p>
      </div>
    </div>
  );
}
