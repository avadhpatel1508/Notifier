import { Bell } from "lucide-react";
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

        <div className="text-right">
          <p className="font-semibold">{user?.name}</p>
          <p className="text-sm text-gray-500">{user?.emailId}</p>
        </div>

      </div>
    </header>
  );
}