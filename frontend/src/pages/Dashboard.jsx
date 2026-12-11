import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

export default function Dashboard() {
  const { user } = useAuth();
  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : "—";

  return (
    <section className="mx-auto max-w-7xl px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-extrabold">Welcome back, {user.name.split(" ")[0]}</h1>
          <p className="mt-1 text-dim">Your StarFlix account dashboard.</p>
        </div>
        <Link to="/" className="rounded-full bg-marquee px-6 py-3 font-extrabold text-velvet hover:brightness-110">
          Book new tickets
        </Link>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_300px]">
        <section className="rounded-xl bg-white p-8 ring-1 ring-ink/5">
          <h2 className="text-2xl font-extrabold">Your bookings</h2>
          <p className="mt-3 text-dim">
            Booking history will appear here when ticket booking is available.
          </p>
        </section>

        <aside className="self-start rounded-xl bg-white p-6 text-center ring-1 ring-ink/5">
          <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-velvet text-3xl font-extrabold text-marquee">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h2 className="mt-3 text-xl font-extrabold">{user.name}</h2>
          <p className="text-sm text-dim">{user.email}</p>
          <dl className="mt-5 space-y-3 border-t border-ink/5 pt-5 text-left text-sm">
            <div><dt className="text-dim">Member since</dt><dd className="font-semibold">{memberSince}</dd></div>
            <div><dt className="text-dim">Account type</dt><dd className="font-semibold capitalize">{user.role || "user"}</dd></div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
