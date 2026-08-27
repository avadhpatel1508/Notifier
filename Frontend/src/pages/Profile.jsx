import { ArrowLeft, CircleUserRound } from "lucide-react";
import { Link } from "react-router";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-2xl">
        <Link to="/dashboard" className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-indigo-600 hover:text-indigo-800"><ArrowLeft size={18} /> Back to dashboard</Link>
        <section className="rounded-xl bg-white p-8 shadow-sm">
          <div className="flex items-center gap-4 border-b border-gray-100 pb-6"><CircleUserRound size={56} className="text-indigo-600" /><div><h1 className="text-2xl font-bold text-gray-900">{user?.name || "Profile"}</h1><p className="text-gray-500">Account profile</p></div></div>
          <dl className="mt-6 space-y-5"><div><dt className="text-sm text-gray-500">Name</dt><dd className="font-medium text-gray-900">{user?.name || "Not available"}</dd></div><div><dt className="text-sm text-gray-500">Email</dt><dd className="font-medium text-gray-900">{user?.emailId || "Not available"}</dd></div></dl>
        </section>
      </div>
    </DashboardLayout>
  );
}