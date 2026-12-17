const sections = [
  ["Acceptance of terms", "By creating an account or booking tickets with StarFlix Cinema, you agree to these terms. If you don't agree, don't use the service."],
  ["Your account", "Keep your password secure. You're responsible for all bookings made from your account. Give accurate information when you register."],
  ["Bookings and payment", "A booking is confirmed only after payment succeeds and you receive an e-ticket. Prices shown include all taxes and fees."],
  ["Cancellations and refunds", "Tickets can be cancelled up to 2 hours before the showtime for a full refund. After that, tickets can't be refunded."],
  ["Showtime changes", "If a show is cancelled or moved, we'll notify you by email and refund your tickets in full."],
  ["At the cinema", "Show your e-ticket at the entrance. Each ticket admits one person to the seat printed on it. Age ratings are enforced at entry."],
  ["Privacy", "We store your name, email, encrypted password and booking history to run your account. We don't sell your personal information."],
  ["Changes to these terms", "We may update these terms. The date at the top of this page shows when they last changed."],
  ["Contact", "Questions about these terms or a booking? Email support@starflixcinema.com."],
];

export default function Terms() {
  return (
    <>
      <section className="relative overflow-hidden bg-velvet text-white">
        <div className="pointer-events-none absolute -top-20 right-0 size-72 rounded-full bg-curtain/60 blur-3xl" />
        <div className="relative mx-auto max-w-3xl px-5 py-14">
          <h1 className="font-display text-5xl font-extrabold uppercase tracking-wide md:text-6xl">Terms and Conditions</h1>
          <p className="mt-2 text-white/70">Last updated: December 17, 2026</p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-12">
        <ol className="divide-y divide-ink/10 overflow-hidden rounded-2xl bg-white ring-1 ring-ink/5">
          {sections.map(([title, text], i) => (
            <li key={title} className="grid grid-cols-[3rem_1fr] gap-2 p-6 transition hover:bg-screen">
              <span className="font-display text-3xl font-extrabold text-marquee">{i + 1}</span>
              <div>
                <h2 className="text-lg font-bold">{title}</h2>
                <p className="mt-1 leading-relaxed text-dim">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}