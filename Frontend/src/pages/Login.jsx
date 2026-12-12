import { useState } from "react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";
import AuthLayout from "../components/AuthLayout";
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

      toast.success(data.message || "Login successful!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Invalid email or password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Sign in"
      description="Open your Notifier workspace."
      footer={<>New to Notifier? <Link className="ui-text-link" to="/register">Create an account</Link></>}
    >
      <form onSubmit={handleSubmit}>
        <label>
          Email address
          <input name="emailId" type="email" autoComplete="email" value={formData.emailId} onChange={handleChange} required />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="current-password" value={formData.password} onChange={handleChange} required />
        </label>
        <button type="submit" className="ui-button ui-button-primary" disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </AuthLayout>
  );
}
