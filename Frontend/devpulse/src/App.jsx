import { useCallback, useEffect, useState } from "react";
import API from "./api/axios";
import Auth from "./pages/Auth.jsx";
import Dashboard from "./pages/Dashboard.jsx";

const saveSessionUser = (user) => {
  localStorage.setItem("dp-user", JSON.stringify(user));
};

const clearStoredSession = () => {
  localStorage.removeItem("dp-token");
  localStorage.removeItem("dp-user");
};

export default function App() {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(() =>
    localStorage.getItem("dp-token") ? "checking" : "signed-out"
  );
  const [sessionError, setSessionError] = useState("");
  const [page, setPage] = useState("overview");

  const applyUser = useCallback((profile) => {
    saveSessionUser(profile);
    setUser(profile);
    setSessionError("");
    setStatus("authenticated");
  }, []);

  useEffect(() => {
    let active = true;
    const handleExpiredSession = () => {
      clearStoredSession();
      setUser(null);
      setSessionError("");
      setPage("overview");
      setStatus("signed-out");
    };

    window.addEventListener("devpulse:session-expired", handleExpiredSession);

    if (!localStorage.getItem("dp-token")) {
      localStorage.removeItem("dp-user");
    } else {
      API.get("/api/user/profile")
        .then(({ data }) => {
          if (active) applyUser(data.user);
        })
        .catch((error) => {
          if (!active || error.response?.status === 401) return;
          setSessionError(
            error.response?.data?.message ||
              "Could not verify your session. Check the backend connection and retry."
          );
          setStatus("verification-error");
        });
    }

    return () => {
      active = false;
      window.removeEventListener("devpulse:session-expired", handleExpiredSession);
    };
  }, [applyUser]);

  async function handleLogin({ token }) {
    localStorage.setItem("dp-token", token);
    setStatus("checking");
    setSessionError("");
    try {
      const { data } = await API.get("/api/user/profile");
      applyUser(data.user);
      setPage("overview");
    } catch (error) {
      if (error.response?.status !== 401) {
        setSessionError(
          error.response?.data?.message ||
            "Login succeeded, but the profile could not be verified. Please retry."
        );
        setStatus("verification-error");
      }
      throw error;
    }
  }

  async function retrySessionCheck() {
    if (!localStorage.getItem("dp-token")) {
      setStatus("signed-out");
      return;
    }
    setStatus("checking");
    setSessionError("");
    try {
      const { data } = await API.get("/api/user/profile");
      applyUser(data.user);
    } catch (error) {
      if (error.response?.status !== 401) {
        setSessionError(
          error.response?.data?.message ||
            "Could not verify your session. Check the backend connection and retry."
        );
        setStatus("verification-error");
      }
    }
  }

  function logout() {
    clearStoredSession();
    setUser(null);
    setPage("overview");
    setSessionError("");
    setStatus("signed-out");
  }

  function updateUser(profile) {
    saveSessionUser(profile);
    setUser(profile);
  }

  function navigate(id) {
    if (["overview", "github", "codeforces", "repositories"].includes(id)) {
      setPage("overview");
      requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      });
    } else {
      setPage(id);
    }
  }

  if (status === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas text-fg">
        <p role="status" className="text-sm text-fg-muted">Checking your DevPulse session…</p>
      </div>
    );
  }

  if (status === "signed-out" || status === "verification-error") {
    return (
      <Auth
        onLogin={handleLogin}
        sessionError={status === "verification-error" ? sessionError : ""}
        onRetrySession={retrySessionCheck}
      />
    );
  }

  return (
    <Dashboard
      key={user?.id}
      user={user}
      page={page}
      onNavigate={navigate}
      onUserUpdate={updateUser}
      onLogout={logout}
    />
  );
}
