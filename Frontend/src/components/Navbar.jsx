import { ChevronRight, UserRound } from "lucide-react";
import { Link, useLocation } from "react-router";
import { useAuth } from "../context/AuthContext";

const pageTitles = {
  "/dashboard": "Overview",
  "/notifications/create": "Compose",
  "/notifications": "Notifications",
  "/profile": "Profile",
};

export default function Navbar() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const initial = user?.name?.trim().charAt(0).toUpperCase();

  return (
    <header className="workspace-topbar">
      <div className="workspace-crumb">
        <span>Workspace</span>
        <ChevronRight size={14} aria-hidden="true" />
        <span>{pageTitles[pathname]}</span>
      </div>
      <Link to="/profile" className="workspace-account" aria-label="Open profile">
        <span className="workspace-avatar">{initial || <UserRound size={17} />}</span>
        {user?.name && <span className="workspace-account-name">{user.name}</span>}
      </Link>
    </header>
  );
}
