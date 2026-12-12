import { useState } from "react";
import { useNavigate } from "react-router";
import toast from "react-hot-toast";
import { 
  Mail, 
  Terminal, 
  Send, 
  Users, 
  Type, 
  MessageSquareText, 
  Eye, 
  Clock,
  CheckCircle
} from "lucide-react";

import DashboardLayout from "../components/DashboardLayout";
import Button from "../components/Button";
import { createBulkNotifications } from "../api/notificationApi";

export default function CreateNotification() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [scheduleDelivery, setScheduleDelivery] = useState(false);
  const [deliveryTime, setDeliveryTime] = useState("");

  const [formData, setFormData] = useState({
    recipient: "",
    channel: "email",
    title: "",
    message: "",
  });

  const parsedRecipients = formData.recipient
    .split(/[\n,;]+/)
    .map((r) => r.trim())
    .filter(Boolean);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const setChannel = (channel) => {
    setFormData((prev) => ({
      ...prev,
      channel,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (parsedRecipients.length === 0) {
      toast.error("Please provide at least one valid recipient.");
      return;
    }

    let scheduledFor;
    if (scheduleDelivery) {
      const chosenTime = new Date(deliveryTime);
      if (!Number.isFinite(chosenTime.getTime()) || chosenTime.getTime() <= Date.now()) {
        toast.error("Choose a future delivery date and time.");
        return;
      }

      const localTime = new Date(chosenTime.getTime() - chosenTime.getTimezoneOffset() * 60_000);
      if (localTime.toISOString().slice(0, 16) !== deliveryTime) {
        toast.error("Choose a time that exists in your timezone.");
        return;
      }
      scheduledFor = chosenTime.toISOString();
    }

    try {
      setLoading(true);

      const { data } = await createBulkNotifications({
        recipients: parsedRecipients,
        channel: formData.channel,
        title: formData.title,
        message: formData.message,
        scheduledFor,
      });

      toast.success(data?.message || `Queued ${parsedRecipients.length} notification(s) successfully!`);

      setFormData({
        recipient: "",
        channel: "email",
        title: "",
        message: "",
      });

      navigate(scheduleDelivery ? "/notifications?status=scheduled" : "/dashboard");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Failed to create and queue notifications."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout legacy>
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
              Dispatch Notification
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Enqueue single or bulk messages with real-time worker distribution.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Left Form: Glass Panel */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 glass-panel rounded-2xl p-6 md:p-8 border border-white/10 shadow-2xl space-y-6"
          >
            {/* Channel Switcher */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5">
                Delivery Channel
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setChannel("email")}
                  className={`flex items-center justify-center gap-3 p-3.5 rounded-xl border text-sm font-semibold transition-all duration-200 cursor-pointer ${
                    formData.channel === "email"
                      ? "bg-indigo-600/30 border-indigo-500/60 text-white shadow-lg shadow-indigo-500/20"
                      : "bg-white/[0.03] border-white/10 text-slate-400 hover:bg-white/[0.06] hover:text-slate-200"
                  }`}
                >
                  <Mail size={18} className={formData.channel === "email" ? "text-indigo-400" : ""} />
                  <span>Email (SMTP)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setChannel("console")}
                  className={`flex items-center justify-center gap-3 p-3.5 rounded-xl border text-sm font-semibold transition-all duration-200 cursor-pointer ${
                    formData.channel === "console"
                      ? "bg-emerald-600/30 border-emerald-500/60 text-white shadow-lg shadow-emerald-500/20"
                      : "bg-white/[0.03] border-white/10 text-slate-400 hover:bg-white/[0.06] hover:text-slate-200"
                  }`}
                >
                  <Terminal size={18} className={formData.channel === "console" ? "text-emerald-400" : ""} />
                  <span>Console Log</span>
                </button>
              </div>
            </div>

            {/* Recipients */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                  <Users size={14} className="text-indigo-400" />
                  <span>Recipients (Bulk Supported)</span>
                </label>
                {parsedRecipients.length > 0 && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                    {parsedRecipients.length} target{parsedRecipients.length > 1 ? "s" : ""}
                  </span>
                )}
              </div>

              <textarea
                rows={3}
                name="recipient"
                value={formData.recipient}
                onChange={handleChange}
                placeholder="alice@example.com, bob@example.com&#10;or multiple lines..."
                className="w-full rounded-xl glass-input px-4 py-3 text-sm text-white placeholder-slate-500 border-white/10 hover:border-white/20 focus:border-indigo-400"
                required
              />
              <p className="mt-1.5 text-xs text-slate-500">
                Separate email addresses or IDs with commas, semicolons, or newlines.
              </p>
            </div>

            {/* Title */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2 flex items-center gap-1.5">
                <Type size={14} className="text-indigo-400" />
                <span>Subject / Title</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="e.g. System Security Alert or Weekly Digest"
                className="w-full rounded-xl glass-input px-4 py-3 text-sm text-white placeholder-slate-500 border-white/10 hover:border-white/20 focus:border-indigo-400"
                required
              />
            </div>

            {/* Message Body */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2 flex items-center gap-1.5">
                <MessageSquareText size={14} className="text-indigo-400" />
                <span>Message Payload</span>
              </label>
              <textarea
                rows={5}
                name="message"
                value={formData.message}
                onChange={handleChange}
                placeholder="Write your notification message here..."
                className="w-full rounded-xl glass-input px-4 py-3 text-sm text-white placeholder-slate-500 border-white/10 hover:border-white/20 focus:border-indigo-400"
                required
              />
              <div className="mt-1.5 flex justify-between text-xs text-slate-500">
                <span>Supports markdown & raw text</span>
                <span>{formData.message.length} characters</span>
              </div>
            </div>

            <fieldset className="space-y-2.5">
              <legend className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                Delivery time
              </legend>
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" name="deliveryTiming" checked={!scheduleDelivery} onChange={() => setScheduleDelivery(false)} />
                Send now
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input type="radio" name="deliveryTiming" checked={scheduleDelivery} onChange={() => setScheduleDelivery(true)} />
                Schedule for later
              </label>
              {scheduleDelivery && (
                <div>
                  <label htmlFor="delivery-time" className="mb-1.5 block text-sm">Delivery date and time</label>
                  <input
                    id="delivery-time"
                    type="datetime-local"
                    value={deliveryTime}
                    onChange={(event) => setDeliveryTime(event.target.value)}
                    className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                    aria-describedby="delivery-timezone"
                    required
                  />
                  <p id="delivery-timezone" className="mt-1.5 text-xs text-slate-400">
                    Timezone: {Intl.DateTimeFormat().resolvedOptions().timeZone.replaceAll("_", " ")}
                  </p>
                </div>
              )}
            </fieldset>

            {/* Submit Button */}
            <Button
              type="submit"
              loading={loading}
              icon={Send}
              className="py-3.5 text-base"
            >
              {scheduleDelivery ? "Schedule notification" : "Queue notification"}
            </Button>
          </form>

          {/* Right Column: Message preview Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-card rounded-2xl p-6 border border-indigo-500/30 shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
                  <Eye size={15} />
                  <span>Message preview</span>
                </div>
              </div>

              {/* Card Preview Body */}
              <div className="mt-5 space-y-4">
                <div className="p-4 rounded-xl bg-black/40 border border-white/10">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                        {formData.channel === "email" ? <Mail size={18} /> : <Terminal size={18} />}
                      </div>
                      <div>
                        <h4 className="font-bold text-white text-sm">
                          {formData.title || "Notification Title Preview"}
                        </h4>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Channel: <span className="capitalize text-slate-200">{formData.channel}</span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-white/5 text-xs text-slate-400">
                    <p className="truncate">
                      <strong>To:</strong>{" "}
                      {parsedRecipients.length > 0
                        ? `${parsedRecipients[0]}${parsedRecipients.length > 1 ? ` (+${parsedRecipients.length - 1} more)` : ""}`
                        : "No recipient specified yet"}
                    </p>
                  </div>

                  <div className="mt-3 rounded-lg bg-white/[0.03] p-3 text-xs text-slate-200 leading-relaxed font-sans min-h-[70px] whitespace-pre-wrap">
                    {formData.message || "Your notification body message will appear here in real time as you compose it..."}
                  </div>
                </div>

                {/* Worker Execution Summary */}
                <div className="rounded-xl p-4 bg-white/[0.02] border border-white/5 space-y-2 text-xs text-slate-400">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-300">
                      <Clock size={13} className="text-indigo-400" /> Dispatch Mode:
                    </span>
                    <span className="text-white font-medium">Asynchronous Worker</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-slate-300">
                      <CheckCircle size={13} className="text-emerald-400" /> Retries:
                    </span>
                    <span className="text-white font-medium">3 attempts with backoff</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}