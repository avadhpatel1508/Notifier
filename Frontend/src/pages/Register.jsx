import { useState } from "react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";
import { Radio, Mail, Lock, User, Sparkles } from "lucide-react";

import Input from "../components/Input";
import Button from "../components/Button";
import { registerUser } from "../api/authApi";

export default function Register() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    emailId: "",
    password: "",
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
      const { data } = await registerUser(formData);

      toast.success(data.message || "Account registered successfully!");
      navigate("/login");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#0b0f19] text-slate-100 flex items-center justify-center p-6 overflow-hidden selection:bg-indigo-500/30">
      {/* Ambient background glowing orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-indigo-600/30 rounded-full blur-3xl animate-float-1" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-purple-600/25 rounded-full blur-3xl animate-float-2" />
        <div className="absolute top-1/2 left-1/3 w-80 h-80 bg-cyan-600/20 rounded-full blur-3xl animate-float-3" />
        <div 
          className="absolute inset-0 opacity-[0.03]" 
          style={{
            backgroundImage: `radial-gradient(rgba(255, 255, 255, 0.4) 1px, transparent 1px)`,
            backgroundSize: '24px 24px'
          }} 
        />
      </div>

      {/* Centered Glass Card */}
      <div className="relative z-10 w-full max-w-md glass-card rounded-3xl p-8 md:p-10 border border-white/15 shadow-2xl backdrop-blur-2xl animate-fade-in-up">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-purple-600 shadow-xl shadow-indigo-500/40 text-white font-bold text-2xl mb-4">
            <Radio className="w-7 h-7 animate-pulse" />
          </div>

          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
            Create Account
          </h1>

          <p className="mt-1.5 text-xs md:text-sm text-slate-400">
            Start distributing asynchronous notifications with BullMQ
          </p>
        </div>

        {/* Register Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            name="name"
            icon={User}
            placeholder="John Doe"
            value={formData.name}
            onChange={handleChange}
            required
          />

          <Input
            label="Email Address"
            name="emailId"
            type="email"
            icon={Mail}
            placeholder="john@example.com"
            value={formData.emailId}
            onChange={handleChange}
            required
          />

          <Input
            label="Password"
            name="password"
            type="password"
            icon={Lock}
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <Button
            type="submit"
            loading={loading}
            icon={Sparkles}
            className="w-full py-3.5 mt-3 text-sm font-bold shadow-lg shadow-indigo-500/30"
          >
            Create Account
          </Button>
        </form>

        {/* Bottom Switch Link */}
        <div className="mt-8 pt-6 border-t border-white/10 text-center text-xs text-slate-400">
          Already registered?{" "}
          <Link
            to="/login"
            className="font-bold text-indigo-400 hover:text-indigo-300 transition-colors ml-1"
          >
            Sign in here →
          </Link>
        </div>
      </div>
    </div>
  );
}