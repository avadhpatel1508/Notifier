import { Bell, CircleUserRound } from "lucide-react";
import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-white shadow-sm px-8 flex items-center justify-between">

      <h2 className="text-2xl font-bold text-gray-800">
        Dashboard
      </h2>

      <div className="flex items-center gap-5">

        <Bell className="text-gray-600" />

        <Link to="/profile" title="Open profile" className="flex items-center gap-3 rounded-lg p-1 transition hover:bg-gray-100">
          <div className="text-right">
            <p className="font-semibold">{user?.name}</p>
            <p className="text-sm text-gray-500">{user?.emailId}</p>
          </div>
          <CircleUserRound className="text-indigo-600" size={30} />
        </Link>

      </div>
    </header>
  );
}