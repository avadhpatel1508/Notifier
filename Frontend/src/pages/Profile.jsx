import { CircleUserRound } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user } = useAuth();

  return (
    <DashboardLayout>
      <header className="workspace-page-heading">
        <h1>Profile</h1>
      </header>
      <section className="ui-panel max-w-xl" aria-labelledby="account-title">
        <header className="panel-heading">
          <h2 id="account-title">Account details</h2>
          <CircleUserRound size={22} aria-hidden="true" />
        </header>
        <dl className="grid gap-4 px-5 pb-5 sm:grid-cols-2">
          <div>
            <dt className="text-sm">Full name</dt>
            <dd className="break-words font-medium">{user?.name || "Not provided"}</dd>
          </div>
          <div>
            <dt className="text-sm">Email address</dt>
            <dd className="break-words font-medium">{user?.emailId || "Not provided"}</dd>
          </div>
        </dl>
      </section>
    </DashboardLayout>
  );
}
