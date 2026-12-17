import { useState } from "react";

export default function FormInput({ label, name, error, type = "text", ...props }) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="mb-4">
      <label htmlFor={name} className="mb-1.5 block text-sm font-bold">{label}</label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={isPassword && show ? "text" : type}
          aria-invalid={!!error}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`w-full rounded-xl border-2 bg-white px-4 py-3 outline-none transition focus:ring-4 ${
            error
              ? "border-red-500 focus:ring-red-500/15"
              : "border-ink/10 focus:border-curtain focus:ring-curtain/15"
          } ${isPassword ? "pr-16" : ""}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-4 my-auto h-fit text-sm font-bold text-curtain hover:underline"
          >
            {show ? "Hide" : "Show"}
          </button>
        )}
      </div>
      {error && <p id={`${name}-error`} className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  );
}