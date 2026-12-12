
import { useState } from "react";
import API from "../api/axios";
import { Code2, Loader2 } from "lucide-react";

export default function Auth({ onLogin, sessionError = "", onRetrySession }) {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      setLoading(true);

      const endpoint = isLogin
        ? "/api/auth/login"
        : "/api/auth/register";

      const { data } = await API.post(endpoint, form);

      if (isLogin) {
        setForm((current) => ({ ...current, password: "" }));
        await onLogin({ token: data.token, user: data.user });
      } else {
        setSuccess("Account created successfully! Please log in.");
        setIsLogin(true);
        setForm({ name: "", email: form.email, password: "" });
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090d18] text-white flex items-center justify-center p-5">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111827] p-8 shadow-2xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600">
            <Code2 size={30} />
          </div>

          <h1 className="text-3xl font-bold tracking-tight">
            Dev<span className="text-blue-400">Pulse</span>
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Your developer activity, all in one place.
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-xl bg-[#090d18] p-1">
          <button
            onClick={() => {
              setIsLogin(true);
              setError("");
              setSuccess("");
            }}
            className={`rounded-lg py-2 text-sm font-medium ${
              isLogin ? "bg-blue-600 text-white" : "text-gray-400"
            }`}
          >
            Login
          </button>

          <button
            onClick={() => {
              setIsLogin(false);
              setError("");
              setSuccess("");
            }}
            className={`rounded-lg py-2 text-sm font-medium ${
              !isLogin ? "bg-blue-600 text-white" : "text-gray-400"
            }`}
          >
            Register
          </button>
        </div>

        <h2 className="mb-1 text-xl font-semibold">
          {isLogin ? "Welcome back!" : "Create your account"}
        </h2>

        <p className="mb-6 text-sm text-gray-400">
          {isLogin
            ? "Sign in to continue to your dashboard."
            : "Join DevPulse and track your developer journey."}
        </p>

        {sessionError && (
          <div role="alert" className="mb-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
            <p>{sessionError}</p>
            <button type="button" onClick={onRetrySession} className="mt-2 font-medium underline underline-offset-2">
              Retry session check
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Full name"
              required
              className="w-full rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 outline-none focus:border-blue-500"
            />
          )}

          <input
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Email address"
            required
            className="w-full rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 outline-none focus:border-blue-500"
          />

          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Password (minimum 6 characters)"
            minLength={6}
            required
            className="w-full rounded-xl border border-white/10 bg-[#090d18] px-4 py-3 outline-none focus:border-blue-500"
          />

          {error && (
            <p className="rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-lg bg-green-500/10 p-3 text-sm text-green-400">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-semibold transition hover:bg-blue-500 disabled:opacity-60"
          >
            {loading && <Loader2 size={18} className="animate-spin" />}
            {loading
              ? "Please wait..."
              : isLogin
              ? "Login to DevPulse"
              : "Create Account"}
          </button>
        </form>

        <div className="mt-7 flex items-center justify-center gap-2 text-xs text-gray-500">
          <Code2 />
          <span>Developer Intelligence Platform</span>
        </div>
      </div>
    </div>
  );
}
