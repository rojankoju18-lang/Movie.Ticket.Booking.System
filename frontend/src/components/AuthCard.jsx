const perks = [
  "Choose your exact seats",
  "E-tickets saved to your account",
  "Free cancellation up to 2 hours before",
];

// Split card used by the Login and Register pages
export default function AuthCard({ title, subtitle, children }) {
  return (
    <section className="flex justify-center bg-[radial-gradient(ellipse_at_top,#E8EFFB,transparent_60%)] px-5 py-12 md:py-16">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-2xl shadow-velvet/15 ring-1 ring-ink/5 lg:grid-cols-[0.9fr_1.1fr]">
        {/* Left panel */}
        <div className="relative hidden overflow-hidden bg-linear-to-br from-velvet via-velvet to-curtain p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute -top-16 -right-16 size-56 rounded-full bg-marquee/20 blur-3xl" />
          <div className="relative">
            <span className="grid size-12 place-items-center rounded-2xl bg-marquee text-2xl text-velvet">★</span>
            <h2 className="mt-8 font-display text-5xl font-extrabold uppercase leading-[0.95] tracking-wide">
              Movie night,<br /><span className="text-marquee">sorted.</span>
            </h2>
          </div>
          <ul className="relative mt-10 space-y-3 text-white/85">
            {perks.map((p) => (
              <li key={p} className="flex items-center gap-3">
                <span className="grid size-6 place-items-center rounded-full bg-marquee/20 text-sm text-marquee">✓</span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        {/* Form side */}
        <div className="p-7 sm:p-10">
          <h1 className="font-display text-5xl font-extrabold uppercase tracking-wide text-velvet">{title}</h1>
          <p className="mt-1 mb-7 text-dim">{subtitle}</p>
          {children}
        </div>
      </div>
    </section>
  );
}