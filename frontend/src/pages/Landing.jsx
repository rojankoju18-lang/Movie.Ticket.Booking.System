import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

const steps = [
  { title: "Pick a movie", text: "See what's showing today and this week, with showtimes for every screen." },
  { title: "Choose your seats", text: "Tap the exact seats you want on the hall map. Taken seats are greyed out." },
  { title: "Pay and go", text: "Get your e-ticket right away and show it at the entrance. No queue at the counter." },
];

const barcode = [3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 3, 1, 2, 4, 1, 3, 2, 1, 3, 2];

export default function Landing() {
  const { user } = useAuth();

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-velvet text-white">
        <div className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-curtain/70 blur-3xl" />
        <div className="pointer-events-none absolute -right-16 bottom-0 size-80 rounded-full bg-marquee/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-16 md:py-24 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-sm backdrop-blur">
              <span className="size-2 animate-pulse rounded-full bg-marquee" />
              Now booking · No queues
            </span>

            <h1 className="mt-6 font-display text-6xl font-extrabold uppercase leading-[0.95] tracking-wide md:text-8xl">
              Your seat is{" "}
              <span className="bg-linear-to-r from-marquee to-amber-200 bg-clip-text text-transparent">waiting.</span>
            </h1>

            <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/75">
              Book movie tickets online with StarFlix Cinema, choose your own seats, and skip the line at the counter.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                to={user ? "/dashboard" : "/register"}
                className="group inline-flex items-center gap-2 rounded-full bg-button px-7 py-3.5 font-bold text-white shadow-lg shadow-button/25 transition hover:-translate-y-0.5 hover:shadow-xl"
              >
                {user ? "My bookings" : "Create free account"}
                <span className="transition group-hover:translate-x-1">→</span>
              </Link>
              {!user && (
                <Link to="/login" className="rounded-full border border-white/25 bg-white/5 px-7 py-3.5 font-bold backdrop-blur transition hover:bg-white/15">
                  Log in
                </Link>
              )}
            </div>
          </div>

          {/* Floating ticket */}
          <div className="mx-auto w-full max-w-sm animate-float">
            <div className="rounded-3xl bg-screen text-ink shadow-2xl shadow-black/40">
              <div className="p-6 pb-5">
                <p className="text-sm text-dim">Now showing</p>
                <p className="mt-1 font-display text-4xl font-extrabold uppercase leading-none tracking-wide">
                  The Last Projectionist
                </p>
                <div className="mt-5 grid grid-cols-3 gap-3 text-sm">
                  <div><p className="text-dim">Hall</p><p className="font-bold">2</p></div>
                  <div><p className="text-dim">Seats</p><p className="font-bold">F7, F8</p></div>
                  <div><p className="text-dim">Time</p><p className="font-bold">7:30 PM</p></div>
                </div>
              </div>

              <div className="relative border-t-2 border-dashed border-ink/20">
                <span className="absolute -top-3.5 -left-3.5 size-7 rounded-full bg-velvet" />
                <span className="absolute -top-3.5 -right-3.5 size-7 rounded-full bg-velvet" />
              </div>

              <div className="flex items-center justify-between p-6 pt-5">
                <div className="flex h-10 items-stretch gap-[2px]" aria-hidden="true">
                  {barcode.map((w, i) => (
                    <span key={i} className="bg-ink" style={{ width: w }} />
                  ))}
                </div>
                <span className="font-display text-2xl font-extrabold uppercase tracking-wide text-curtain">StarFlix</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How booking works */}
      <section className="mx-auto max-w-7xl px-5 py-20">
        <h2 className="font-display text-5xl font-extrabold uppercase tracking-wide text-velvet">How booking works</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => (
            <li
              key={s.title}
              className="group rounded-2xl bg-white p-7 ring-1 ring-ink/5 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl hover:shadow-velvet/10"
            >
              <span className="grid size-12 place-items-center rounded-full bg-marquee font-display text-2xl font-extrabold text-velvet transition group-hover:scale-110">
                {i + 1}
              </span>
              <h3 className="mt-5 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 leading-relaxed text-dim">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Closing banner */}
      {!user && (
        <section className="mx-auto max-w-7xl px-5 pb-20">
          <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-velvet to-curtain px-8 py-14 text-center text-white md:py-16">
            <div className="absolute -top-20 left-1/2 size-72 -translate-x-1/2 rounded-full bg-marquee/20 blur-3xl" />
            <h2 className="relative font-display text-5xl font-extrabold uppercase tracking-wide md:text-6xl">Ready for movie night?</h2>
            <p className="relative mt-3 text-white/75">Create your free account and book your first seats in minutes.</p>
            <Link
              to="/register"
              className="relative mt-8 inline-block rounded-full bg-button px-8 py-3.5 font-bold text-white transition hover:-translate-y-0.5 hover:shadow-xl"
            >
              Get started
            </Link>
          </div>
        </section>
      )}
    </>
  );
}