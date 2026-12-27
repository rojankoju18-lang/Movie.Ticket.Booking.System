import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatCard from "../../components/admin/StatCard.jsx";
import { getStats } from "../../services/adminService.js";
import { getErrors } from "../../utils/getError.js";

const money = (total, currency) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency }).format(total);

export default function AdminOverview() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getStats()
      .then(({ data: result }) => active && setData(result))
      .catch((err) => active && setError(getErrors(err).general));
    return () => { active = false; };
  }, []);

  if (error) return <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">{error}</p>;
  if (!data) return <p className="text-dim">Loading overview…</p>;

  const { stats, recentBookings } = data;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-extrabold uppercase tracking-wide text-velvet">Overview</h1>
          <p className="mt-1 text-dim">What's happening at StarFlix right now.</p>
        </div>
        <Link to="/admin/movies?new=1" className="rounded-full bg-button px-6 py-3 font-extrabold text-white transition hover:brightness-110">
          + Add a movie
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-6">
        <StatCard accent label="Now showing" value={stats.movies.nowShowing} hint="Movies on sale" />
        <StatCard label="Coming soon" value={stats.movies.comingSoon} hint="Not released yet" />
        <StatCard label="Upcoming screenings" value={stats.upcomingScreenings} />
        <StatCard label="Bookings" value={stats.bookings} />
        <StatCard label="Members" value={stats.users} hint={`${stats.admins} admin${stats.admins === 1 ? "" : "s"}`} />
        <div className="rounded-2xl bg-white p-5 ring-1 ring-ink/10">
          <p className="text-sm font-bold text-dim">Revenue</p>
          {stats.revenue.length === 0 ? (
            <p className="mt-2 text-dim">No sales yet</p>
          ) : (
            stats.revenue.map((r) => (
              <p key={r.currency} className="mt-1 font-display text-3xl font-extrabold text-velvet">{money(r.total, r.currency)}</p>
            ))
          )}
        </div>
      </div>

      <section aria-labelledby="recent-heading" className="mt-8 rounded-2xl bg-white p-5 ring-1 ring-ink/10">
        <h2 id="recent-heading" className="font-display text-3xl font-extrabold uppercase text-velvet">Recent bookings</h2>
        {recentBookings.length === 0 ? (
          <p className="mt-3 text-dim">No bookings yet. They'll show up here as soon as someone buys a ticket.</p>
        ) : (
          <ul className="mt-3 divide-y divide-ink/10">
            {recentBookings.map((b) => (
              <li key={b._id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div className="min-w-0">
                  <p className="truncate font-bold">{b.movieTitle}</p>
                  <p className="text-sm text-dim">
                    {b.user?.name ?? "Deleted user"} · Seats {b.seats.join(", ")} · {new Date(b.startsAt).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                <p className="font-extrabold text-curtain">{money(b.totalPrice, b.currency)}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}