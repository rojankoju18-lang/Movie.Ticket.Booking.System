import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

export default function Dashboard() {
  const { user } = useAuth();
  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : "—";
  const firstName = user.name.split(" ")[0];

  return (
    <section className="mx-auto max-w-7xl px-6 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold sm:text-4xl">Welcome back, {firstName}</h1>
          <p className="mt-1 text-dim">Here are your tickets and bookings.</p>
        </div>
        <Link to="/" className="rounded-full bg-marquee px-6 py-3 text-center font-extrabold text-velvet hover:brightness-110">
          Book new tickets
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <StatCard label="Upcoming tickets" value="0" highlight />
        <StatCard label="Movies watched" value="0" />
        <StatCard label="Member since" value={memberSince === "—" ? "—" : memberSince.split(" ").pop()} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(250px,0.82fr)]">
        <div className="min-w-0">
          <h2 className="mb-3 text-xl font-extrabold">Upcoming tickets</h2>
          <div className="rounded-xl bg-white p-8 text-center ring-1 ring-ink/10">
            <p className="font-semibold">No upcoming tickets.</p>
            <Link to="/" className="mt-2 inline-block font-extrabold text-curtain hover:underline">
              Find a movie to watch
            </Link>
          </div>

          <h2 className="mb-3 mt-6 text-xl font-extrabold">Past bookings</h2>
          <div className="overflow-x-auto rounded-xl bg-white ring-1 ring-ink/10">
            <table className="w-full min-w-[440px] text-left text-sm">
              <thead className="text-dim">
                <tr>
                  <th className="px-4 py-3 font-extrabold">Movie</th>
                  <th className="px-4 py-3 font-extrabold">Date</th>
                  <th className="px-4 py-3 font-extrabold">Seats</th>
                  <th className="px-4 py-3 font-extrabold">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td colSpan="4" className="px-4 py-6 text-center text-dim">
                    No past bookings yet.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <aside className="self-start rounded-xl bg-white p-5 text-center ring-1 ring-ink/10">
          <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-velvet text-2xl font-extrabold text-marquee">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <h2 className="mt-2 text-xl font-extrabold">{user.name}</h2>
          <p className="text-sm text-dim">{user.email}</p>
          <dl className="mt-4 space-y-2 border-t border-ink/10 pt-3 text-left text-sm">
            <div><dt className="text-dim">Member since</dt><dd className="font-semibold">{memberSince}</dd></div>
            <div><dt className="text-dim">Account</dt><dd className="font-semibold capitalize">{user.role === "user" ? "Standard" : user.role || "Standard"}</dd></div>
          </dl>
          <button type="button" disabled className="mt-4 w-full rounded-full border-2 border-curtain py-1.5 text-sm font-extrabold text-curtain opacity-70" title="Profile editing is not available yet">
            Edit profile
          </button>
        </aside>
      </div>
    </section>
  );
}

function StatCard({ label, value, highlight = false }) {
  return (
    <article className="rounded-xl bg-white px-4 py-3 ring-1 ring-ink/10">
      <p className="text-sm text-dim">{label}</p>
      <p className={`mt-1 text-3xl font-extrabold ${highlight ? "text-curtain" : "text-ink"}`}>{value}</p>
    </article>
  );
}
