export default function FormInput({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  autoComplete,
}) {
  return (
    <div className="mb-4">
      <label htmlFor={name} className="mb-1 block font-extrabold text-ink">{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className="w-full rounded-lg border border-black/15 px-4 py-3 outline-none focus:border-curtain focus:ring-2 focus:ring-curtain/20"
      />
      {error && <small id={`${name}-error`} className="mt-1 block text-red-700">{error}</small>}
    </div>
  );
}