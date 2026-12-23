export default function StatCard({ label, value, hint, accent = false }) {
  return (
    <div className={`rounded-2xl p-5 ring-1 ${accent ? "bg-velvet text-white ring-velvet" : "bg-white ring-ink/10"}`}>
      <p className={`text-sm font-bold ${accent ? "text-white/70" : "text-dim"}`}>{label}</p>
      <p className={`mt-1 font-display text-5xl font-extrabold ${accent ? "text-marquee" : "text-velvet"}`}>{value}</p>
      {hint && <p className={`mt-1 text-sm ${accent ? "text-white/60" : "text-dim"}`}>{hint}</p>}
    </div>
  );
}