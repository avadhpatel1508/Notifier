import { useState } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import DashboardLayout from "../components/DashboardLayout";
import { createBulkNotifications } from "../api/notificationApi";

export default function CreateNotification() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    recipient: "",
    channel: "email",
    title: "",
    message: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const recipients = formData.recipient
        .split(/[\n,;]+/)
        .map((recipient) => recipient.trim())
        .filter(Boolean);

      const { data } = await createBulkNotifications({
        recipients,
        channel: formData.channel,
        title: formData.title,
        message: formData.message,
      });

      toast.success(data.message || "Notification created successfully!");

      setFormData({
        recipient: "",
        channel: "email",
        title: "",
        message: "",
      });
      navigate("/dashboard");

    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to create notification."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>

      <div className="mx-auto max-w-3xl">

        <div className="mb-8">
          <h1 className="text-3xl font-bold">
            Create Notification
          </h1>

          <p className="mt-2 text-gray-500">
            Send email or console notifications.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-xl bg-white p-8 shadow"
        >

          <div>
            <label className="mb-2 block font-medium">
              Recipients
            </label>

            <input
              type="text"
              name="recipient"
              value={formData.recipient}
              onChange={handleChange}
              placeholder="john@gmail.com, jane@gmail.com"
              className="w-full rounded-lg border p-3 outline-none focus:border-indigo-500"
              required
            />
            <p className="mt-2 text-sm text-gray-500">
              Separate email addresses with commas, semicolons, or new lines.
            </p>
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Channel
            </label>

            <select
              name="channel"
              value={formData.channel}
              onChange={handleChange}
              className="w-full rounded-lg border p-3 outline-none focus:border-indigo-500"
            >
              <option value="email">Email</option>
              <option value="console">Console</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Title
            </label>

            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Notification title"
              className="w-full rounded-lg border p-3 outline-none focus:border-indigo-500"
              required
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Message
            </label>

            <textarea
              rows={6}
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder="Enter your notification message..."
              className="w-full rounded-lg border p-3 outline-none focus:border-indigo-500"
              required
            />
          </div>

          <button
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Sending..." : "Send Notification"}
          </button>

        </form>

      </div>

    </DashboardLayout>
  );
}