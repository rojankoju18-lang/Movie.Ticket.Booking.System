import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard.jsx";
import FormInput from "../components/FormInput.jsx";
import useForm from "../hooks/useForm.js";
import useAuth from "../hooks/useAuth.js";
import { getErrors } from "../utils/getError.js";

export default function Register() {
  const { values, handleChange } = useForm({
    name: "", email: "", password: "", confirmPassword: "", acceptedTerms: false,
  });
  const [errors, setErrors] = useState({ fields: {}, general: "" });
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = { fields: {}, general: "" };
    if (values.name.trim().length < 2) nextErrors.fields.name = "Name must be at least 2 characters";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.fields.email = "Enter a valid email address";
    }
    if (values.password.length < 8) {
      nextErrors.fields.password = "Password must be at least 8 characters";
    } else if (!/[a-z]/.test(values.password) || !/[A-Z]/.test(values.password) || !/[0-9]/.test(values.password)) {
      nextErrors.fields.password = "Use uppercase, lowercase, and numeric characters";
    }
    if (values.password !== values.confirmPassword) {
      nextErrors.fields.confirmPassword = "Passwords don't match";
    }
    if (!values.acceptedTerms) {
      nextErrors.fields.acceptedTerms = "Accept the Terms and Conditions to continue";
    }
    if (Object.keys(nextErrors.fields).length) {
      setErrors(nextErrors);
      return;
    }
    setSubmitting(true);
    try {
      await register({
        name: values.name,
        email: values.email,
        password: values.password,
      });
      navigate("/login", {
        replace: true,
        state: { message: "Account created successfully. Please log in to continue." },
      });
    } catch (err) { setErrors(getErrors(err)); }
    finally { setSubmitting(false); }
  };

  return (
    <AuthCard title="Create account" subtitle="Join StarFlix to book tickets and pick your seats.">
      <form onSubmit={handleSubmit} noValidate>
        {errors.general && <p className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-red-700">{errors.general}</p>}
        <FormInput label="Full name" name="name" autoComplete="name"
          value={values.name} onChange={handleChange} error={errors.fields.name} />
        <FormInput label="Email" name="email" type="email" autoComplete="email"
          value={values.email} onChange={handleChange} error={errors.fields.email} />
        <FormInput label="Password" name="password" type="password" autoComplete="new-password"
          value={values.password} onChange={handleChange} error={errors.fields.password} />
        <FormInput label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password"
          value={values.confirmPassword} onChange={handleChange} error={errors.fields.confirmPassword} />
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="acceptedTerms" checked={values.acceptedTerms}
            onChange={handleChange} className="mt-1 size-4 accent-curtain" />
          <span>I agree to the <Link to="/terms" target="_blank" className="font-extrabold text-curtain hover:underline">Terms and Conditions</Link></span>
        </label>
        {errors.fields.acceptedTerms && <small className="mt-1 block text-red-700">{errors.fields.acceptedTerms}</small>}
        <button disabled={submitting}
          className="mt-6 w-full rounded-full bg-curtain py-3 font-extrabold text-white hover:bg-velvet disabled:opacity-60">
          {submitting ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="mt-6 text-center text-dim">
        Already have an account? <Link to="/login" className="font-extrabold text-curtain hover:underline">Login</Link>
      </p>
    </AuthCard>
  );
}