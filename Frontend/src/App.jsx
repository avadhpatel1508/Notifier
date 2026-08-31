import { Routes, Route, Navigate } from "react-router";
import Login from "./pages/Login";
import Register from "./pages/Register";
import { useAuth } from "./context/AuthContext";
import Dashboard from "./pages/Dashboard";
import CreateNotification from "./pages/CreateNotification";
import Notifications from "./pages/Notifications";
import Profile from "./pages/Profile";
function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-[#0b0f19] text-slate-100 overflow-hidden">
        <div className="absolute w-72 h-72 bg-indigo-600/20 rounded-full blur-3xl animate-float-1" />
        <div className="relative z-10 glass-card rounded-2xl p-8 border border-white/10 flex flex-col items-center gap-4 shadow-2xl backdrop-blur-2xl">
          <div className="w-10 h-10 border-4 border-indigo-500/20 border-t-indigo-500 rounded-full animate-spin" />
          <p className="text-sm font-semibold tracking-wide text-slate-300">Initializing Notifier Engine...</p>
        </div>
      </div>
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