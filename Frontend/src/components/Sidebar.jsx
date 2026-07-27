import { Bell, LayoutDashboard, PlusCircle, LogOut } from "lucide-react";
import { NavLink } from "react-router";

const links = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    name: "Create",
    icon: PlusCircle,
    path: "/notifications/create",
  },
  {
    name: "Notifications",
    icon: Bell,
    path: "/notifications",
  },
];

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white shadow-lg border-r hidden md:flex flex-col">
      <div className="h-16 flex items-center justify-center border-b">
        <h1 className="text-2xl font-bold text-indigo-600">
          Notifier
        </h1>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {links.map(({ name, icon: Icon, path }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-4 py-3 transition
              ${
                isActive
                  ? "bg-indigo-600 text-white"
                  : "hover:bg-indigo-50 text-gray-700"
              }`
            }
          >
            <Icon size={20} />
            {name}
          </NavLink>
        ))}
      </nav>

      <button className="m-4 flex items-center justify-center gap-2 rounded-lg bg-red-500 py-3 text-white hover:bg-red-600">
        <LogOut size={18} />
        Logout
      </button>
    </aside>
  );
}