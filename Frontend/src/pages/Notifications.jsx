import { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import NotificationList from "../components/NotificationList";
import { getNotifications } from "../api/notificationApi";

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    getNotifications().then(({ data }) => setNotifications(data.notifications || [])).catch(console.error);
  }, []);

  return (
    <DashboardLayout>
      <div className="mb-8"><h1 className="text-3xl font-bold text-gray-900">All notifications</h1><p className="mt-2 text-gray-500">Review every notification and its full message.</p></div>
      <section className="rounded-xl bg-white p-6 shadow-sm"><NotificationList notifications={notifications} emptyMessage="No notifications found." /></section>
    </DashboardLayout>
  );
}