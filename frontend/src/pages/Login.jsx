import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard.jsx";
import FormInput from "../components/FormInput.jsx";
import useForm from "../hooks/useForm.js";
import useAuth from "../hooks/useAuth.js";
import { getErrors } from "../utils/getError.js";

export default function Login() {
  const { values, handleChange } = useForm({ email: "", password: "" });
  const [errors, setErrors] = useState({ fields: {}, general: "" });
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = { fields: {}, general: "" };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.fields.email = "Enter a valid email address";
    }
    if (!values.password) {
      nextErrors.fields.password = "Password is required";
    }
    if (Object.keys(nextErrors.fields).length) {
      setErrors(nextErrors);
      return;
    }
    setSubmitting(true);
    try { await login(values); navigate("/dashboard", { replace: true }); }
    catch (err) { setErrors(getErrors(err)); }
    finally { setSubmitting(false); }
  };

  return (
    <AuthCard title="Login" subtitle="Welcome back to StarFlix. Your next show is a few clicks away.">
      <form onSubmit={handleSubmit} noValidate>
        {location.state?.message && <p className="mb-4 rounded-lg bg-green-50 px-4 py-3 text-green-700">{location.state.message}</p>}
        {errors.general && <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-red-700">{errors.general}</p>}
        <FormInput label="Email" name="email" type="email" autoComplete="email"
          value={values.email} onChange={handleChange} error={errors.fields.email} />
        <FormInput label="Password" name="password" type="password" autoComplete="current-password"
          value={values.password} onChange={handleChange} error={errors.fields.password} />
        <button disabled={submitting}
          className="mt-2 w-full rounded-full bg-curtain py-3 font-extrabold text-white hover:bg-velvet disabled:opacity-60">
          {submitting ? "Logging in…" : "Login"}
        </button>
      </form>
      <p className="mt-6 text-center text-dim">
        New to StarFlix? <Link to="/register" className="font-extrabold text-curtain hover:underline">Create an account</Link>
      </p>
    </AuthCard>
  );
}