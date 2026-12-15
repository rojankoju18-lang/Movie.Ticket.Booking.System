import { Link } from "react-router-dom";

const steps = [
  { title: "Pick a movie", text: "See what's showing today and this week, with showtimes for every screen." },
  { title: "Choose your seats", text: "Tap the exact seats you want on the hall map. Taken seats are greyed out." },
  { title: "Pay and go", text: "Get your e-ticket right away and show it at the entrance." },
];

export default function Landing() {
  return (
    <>
      <section className="bg-black px-4 py-8 md:px-10 md:py-12">
        <div
          className="relative mx-auto flex min-h-[70vh] max-w-7xl items-end overflow-hidden rounded-2xl bg-velvet bg-cover bg-center"
          style={{ backgroundImage: "url('/hero.jpg')" }}
        >
          {/* dark fade so the white text is readable on any photo */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <div className="relative px-8 pb-12 text-white md:px-16 md:pb-16">
            <h1 className="text-5xl font-extrabold leading-tight md:text-7xl">StarFlix Cinema</h1>
            <p className="mt-4 text-xl leading-relaxed md:text-2xl">
              123 Main Road<br />Your City<br />Open daily 10 AM – 11 PM
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/login" className="rounded-full bg-marquee px-7 py-3 text-lg font-extrabold text-velvet hover:brightness-110">
                Book tickets
              </Link>
              <Link to="/register" className="rounded-full border-2 border-white/60 px-7 py-3 text-lg font-extrabold hover:bg-white/10">
                Sign up
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <h2 className="text-4xl font-extrabold">How booking works</h2>
        <ol className="mt-8 grid gap-8 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title} className="border-t-4 border-curtain pt-4">
              <span className="text-5xl font-extrabold text-marquee">{i + 1}</span>
              <h3 className="mt-1 text-xl font-extrabold">{s.title}</h3>
              <p className="mt-1 text-dim">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}