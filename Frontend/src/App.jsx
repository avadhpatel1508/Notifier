import { Routes, Route, Navigate } from "react-router";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { useAuth } from "./context/AuthContext";
import Dashboard from "./pages/Dashboard";
import CreateNotification from "./pages/CreateNotification";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
function App() {
  const { user, loading, sessionError, retrySession } = useAuth();

  if (loading) {
    return <main className="app-loading" role="status">Loading workspace…</main>;
  }

  if (sessionError) {
    return (
      <main className="app-loading">
        <div className="space-y-3 text-center">
          <p role="alert">Couldn’t check your session. Please try again.</p>
          <button type="button" className="ui-button" onClick={retrySession}>Retry session check</button>
        </div>
      </main>
    );
  }

  return (
    <Routes>
      {!user ? (
        <>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </>
      ) : (
        <>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/notifications/create" element={<CreateNotification />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/profile" element={<Profile />} />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </>
      )}
    </Routes>
  );
}

export default App;