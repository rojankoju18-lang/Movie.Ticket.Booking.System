import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard.jsx";
import FormInput from "../components/FormInput.jsx";
import useForm from "../hooks/useForm.js";
import useAuth from "../hooks/useAuth.js";
import { getErrors } from "../utils/getError.js";
import { validateRegister } from "../utils/validators.js";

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
    const fields = validateRegister(values);
    if (Object.keys(fields).length) return setErrors({ fields, general: "" });

    setSubmitting(true);
    try {
      await register({
        name: values.name,
        email: values.email,
        password: values.password,
        confirmPassword: values.confirmPassword,
        acceptedTerms: true,
      });
      navigate("/dashboard");
    } catch (err) {
      setErrors(getErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard title="Create account" subtitle="Join StarFlix to book tickets and pick your seats.">
      <form onSubmit={handleSubmit} noValidate>
        {errors.general && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-red-700">{errors.general}</p>}
        <FormInput label="Full name" name="name" autoComplete="name" placeholder="Your full name"
          value={values.name} onChange={handleChange} error={errors.fields.name} />
        <FormInput label="Email" name="email" type="email" autoComplete="email" placeholder="you@example.com"
          value={values.email} onChange={handleChange} error={errors.fields.email} />
        <FormInput label="Password" name="password" type="password" autoComplete="new-password" placeholder="At least 8 characters, with a number"
          value={values.password} onChange={handleChange} error={errors.fields.password} />
        <FormInput label="Confirm password" name="confirmPassword" type="password" autoComplete="new-password" placeholder="Repeat your password"
          value={values.confirmPassword} onChange={handleChange} error={errors.fields.confirmPassword} />

        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            name="acceptedTerms"
            checked={values.acceptedTerms}
            onChange={handleChange}
            className="mt-0.5 size-5 accent-curtain"
          />
          <span>
            I agree to the{" "}
            <Link to="/terms" target="_blank" className="font-bold text-curtain hover:underline">Terms and Conditions</Link>
          </span>
        </label>
        {errors.fields.acceptedTerms && <p className="mt-1.5 text-sm text-red-600">{errors.fields.acceptedTerms}</p>}

        <button
          disabled={submitting}
          className="mt-6 w-full rounded-full bg-button py-3.5 font-bold text-white shadow-lg shadow-button/25 transition hover:-translate-y-0.5 hover:bg-velvet disabled:translate-y-0 disabled:opacity-60"
        >
          {submitting ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="mt-7 text-center text-dim">
        Already have an account? <Link to="/login" className="font-bold text-curtain hover:underline">Log in</Link>
      </p>
    </AuthCard>
  );
}