import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import AuthCard from "../components/AuthCard.jsx";
import FormInput from "../components/FormInput.jsx";
import useForm from "../hooks/useForm.js";
import useAuth from "../hooks/useAuth.js";
import { getErrors } from "../utils/getError.js";
import { validateLogin } from "../utils/validators.js";

export default function Login() {
  const { values, handleChange } = useForm({ email: "", password: "" });
  const [errors, setErrors] = useState({ fields: {}, general: "" });
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fields = validateLogin(values);
    if (Object.keys(fields).length) return setErrors({ fields, general: "" });

    setSubmitting(true);
    try {
      const signedIn = await login(values);
      const home = signedIn.role === "admin" ? "/admin" : "/dashboard";
      navigate(location.state?.from || home, { replace: true });
    } catch (err) {
      setErrors(getErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard title="Log in" subtitle="Welcome back. Your next show is a few clicks away.">
      {location.state?.from && (
        <p className="mb-5 rounded-xl bg-marquee/20 px-4 py-3 text-sm font-medium">Please log in to continue.</p>
      )}
      <form onSubmit={handleSubmit} noValidate>
        {errors.general && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-red-700">{errors.general}</p>}
        <FormInput label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com"
          value={values.email} onChange={handleChange} error={errors.fields.email} />
        <FormInput label="Password" name="password" type="password" autoComplete="current-password" placeholder="Your password"
          value={values.password} onChange={handleChange} error={errors.fields.password} />
        <button
          disabled={submitting}
          className="mt-2 w-full rounded-full bg-button py-3.5 font-bold text-white shadow-lg shadow-button/25 transition hover:-translate-y-0.5 hover:bg-velvet disabled:translate-y-0 disabled:opacity-60"
        >
          {submitting ? "Logging in…" : "Log in"}
        </button>
      </form>
      <p className="mt-7 text-center text-dim">
        New to StarFlix? <Link to="/register" className="font-bold text-curtain hover:underline">Create an account</Link>
      </p>
    </AuthCard>
  );
}