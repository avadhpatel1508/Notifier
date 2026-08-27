import { useState } from "react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";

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

      toast.success(data.message || "Account created successfully!");

      navigate("/login");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-800">
            Create Account
          </h1>

          <p className="mt-2 text-gray-500">
            Register to start sending notifications.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          <Input
            label="Name"
            name="name"
            placeholder="John Doe"
            value={formData.name}
            onChange={handleChange}
            required={true}
          />

          <Input
            label="Email"
            name="emailId"
            type="email"
            placeholder="john@example.com"
            value={formData.emailId}
            onChange={handleChange}
            required={true}
          />

          <Input
            label="Password"
            name="password"
            type="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={handleChange}
            required={true}
          />

          <Button type="submit" disabled={loading}>
            {loading ? "Creating Account..." : "Create Account"}
          </Button>

        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?

          <Link
            to="/login"
            className="ml-2 font-semibold text-indigo-600 hover:text-indigo-700"
          >
            Login
          </Link>
        </p>

      </div>
    </div>
  );
}