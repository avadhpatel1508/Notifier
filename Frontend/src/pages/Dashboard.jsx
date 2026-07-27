import DashboardLayout from "../components/DashboardLayout";
import StatCard from "../components/StatCard";

export default function Dashboard() {
  return (
    <DashboardLayout>

      <div className="mb-8">
        <h1 className="text-3xl font-bold">
          Welcome 👋
        </h1>

        <p className="text-gray-500 mt-2">
          Manage and monitor all your notifications.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Total Notifications"
          value="24"
          color="text-indigo-600"
        />

        <StatCard
          title="Queued"
          value="5"
          color="text-yellow-500"
        />

        <StatCard
          title="Sent"
          value="17"
          color="text-green-600"
        />

        <StatCard
          title="Failed"
          value="2"
          color="text-red-500"
        />

      </div>

      <div className="mt-10 rounded-xl bg-white p-6 shadow">

        <h2 className="mb-5 text-xl font-semibold">
          Recent Activity
        </h2>

        <div className="space-y-4">

          <div className="flex justify-between border-b pb-3">
            <span>Email notification sent</span>
            <span className="text-green-600 font-medium">
              Sent
            </span>
          </div>

          <div className="flex justify-between border-b pb-3">
            <span>Password reset email</span>
            <span className="text-yellow-500 font-medium">
              Queued
            </span>
          </div>

          <div className="flex justify-between">
            <span>Console notification</span>
            <span className="text-red-500 font-medium">
              Failed
            </span>
          </div>

        </div>

      </div>

    </DashboardLayout>
  );
}