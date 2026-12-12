import { useState } from "react";
import { Link, useNavigate } from "react-router";
import toast from "react-hot-toast";
import AuthLayout from "../components/AuthLayout";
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
    <AuthLayout
      title="Create an account"
      description="Set up your Notifier workspace."
      footer={<>Already have an account? <Link className="ui-text-link" to="/login">Sign in</Link></>}
    >
      <form onSubmit={handleSubmit}>
        <label>
          Full name
          <input name="name" autoComplete="name" value={formData.name} onChange={handleChange} required />
        </label>
        <label>
          Email address
          <input name="emailId" type="email" autoComplete="email" value={formData.emailId} onChange={handleChange} required />
        </label>
        <label>
          Password
          <input name="password" type="password" autoComplete="new-password" value={formData.password} onChange={handleChange} required />
        </label>
        <button type="submit" className="ui-button ui-button-primary" disabled={loading}>
          {loading ? "Creating account…" : "Create account"}
        </button>
      </form>
    </AuthLayout>
  );
}
