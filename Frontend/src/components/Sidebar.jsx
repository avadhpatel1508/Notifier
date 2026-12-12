import { useState } from "react";
import { Bell, LayoutDashboard, LogOut, Plus, UserRound } from "lucide-react";
import { NavLink, useNavigate } from "react-router";
import toast from "react-hot-toast";
import { logoutUser } from "../api/authApi";
import { useAuth } from "../context/AuthContext";

const links = [
  { label: "Overview", icon: LayoutDashboard, path: "/dashboard" },
  { label: "Notifications", icon: Bell, path: "/notifications" },
  { label: "Compose", icon: Plus, path: "/notifications/create" },
  { label: "Profile", icon: UserRound, path: "/profile" },
];

export default function Sidebar() {
  const { setUser } = useAuth();
  const navigate = useNavigate();

  const [signingOut, setSigningOut] = useState(false);

  async function handleLogout() {
    setSigningOut(true);
    try {
      await logoutUser();
      sessionStorage.removeItem("notifier_token");
      setUser(null);
      toast.success("Signed out");
      navigate("/login", { replace: true });
    } catch {
      toast.error("Couldn’t sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <aside className="workspace-rail">
      <NavLink to="/dashboard" className="notifier-brand">
        <span className="notifier-mark"><Bell size={18} aria-hidden="true" /></span>
        <span>Notifier</span>
      </NavLink>

      <nav className="workspace-nav" aria-label="Workspace">
        {links.map(({ label, icon: Icon, path }) => (
          <NavLink key={path} to={path} end className="workspace-nav-link">
            <Icon size={17} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <button type="button" className="workspace-nav-link workspace-signout" onClick={handleLogout} disabled={signingOut}>
        <LogOut size={17} aria-hidden="true" />
        <span>{signingOut ? "Signing out…" : "Sign out"}</span>
      </button>
    </aside>
  );
}
