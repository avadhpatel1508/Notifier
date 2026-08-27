import { useState } from "react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";

import Input from "../components/Input";
import Button from "../components/Button";

import { loginUser } from "../api/authApi";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { setUser } = useAuth();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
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

      const { data } = await loginUser(formData);

      setUser(data.user ?? data.data);
      sessionStorage.setItem("notifier_token", data.token);

      toast.success(data.message || "Login successful");

      navigate("/dashboard");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Invalid credentials"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold">
            Welcome Back
          </h1>

          <p className="mt-2 text-gray-500">
            Login to continue
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <Input
            label="Email"
            name="emailId"
            type="email"
            value={formData.emailId}
            onChange={handleChange}
          />

          <Input
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={formData.password}
            onChange={handleChange}
          />

          <Button type="submit" disabled={loading}>
            {loading ? "Signing In..." : "Login"}
          </Button>

        </form>

        <p className="mt-6 text-center text-sm">
          Don't have an account?

          <Link
            to="/register"
            className="ml-2 font-semibold text-indigo-600"
          >
            Register
          </Link>
        </p>

      </div>
    </div>
  );
}