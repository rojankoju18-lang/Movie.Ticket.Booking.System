import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

const upcomingTickets = [
  {
    id: "SFX-20481",
    movie: "The Last Projectionist",
    showtime: "Sat, Dec 13 · 7:30 PM · Hall 2",
    seats: "F7, F8",
    ticketCount: 2,
    color: "bg-fuchsia-900",
  },
  {
    id: "SFX-20517",
    movie: "Harbour Lights",
    showtime: "Fri, Dec 19 · 4:15 PM · Hall 1",
    seats: "D4",
    ticketCount: 1,
    color: "bg-cyan-900",
  },
];

const pastBookings = [
  { movie: "Dust Runner", date: "Nov 28", seats: "C5, C6", status: "Watched" },
  { movie: "Paper Kites", date: "Nov 9", seats: "H10", status: "Watched" },
  { movie: "Low Tide", date: "Oct 22", seats: "A3", status: "Cancelled" },
];

export default function Dashboard() {
  const { user } = useAuth();
  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : "Dec 2026";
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
        <StatCard label="Upcoming tickets" value="2" highlight />
        <StatCard label="Movies watched" value="14" />
        <StatCard label="Member since" value={memberSince.split(" ").pop()} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(250px,0.82fr)]">
        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-xl font-extrabold">Upcoming tickets</h2>
            <span className="rounded-full bg-marquee/30 px-3 py-1 text-xs font-bold text-velvet">Demo data</span>
          </div>
          <div className="space-y-3">
            {upcomingTickets.map((ticket) => (
              <article key={ticket.id} className="flex min-w-0 flex-wrap items-center gap-3 rounded-xl bg-white p-3 ring-1 ring-ink/10 sm:flex-nowrap sm:p-4">
                <div className={`h-[70px] w-12 shrink-0 rounded-lg ${ticket.color}`} aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <h3 className="font-extrabold leading-tight">{ticket.movie}</h3>
                  <p className="mt-1 text-xs text-dim sm:text-sm">{ticket.showtime}</p>
                  <p className="text-xs sm:text-sm">Seats <strong>{ticket.seats}</strong> · {ticket.ticketCount} {ticket.ticketCount === 1 ? "ticket" : "tickets"}</p>
                  <p className="text-xs text-dim">Booking #{ticket.id}</p>
                </div>
                <div className="flex w-full shrink-0 items-center justify-end gap-3 border-t border-dashed border-ink/20 pt-3 sm:w-24 sm:flex-col sm:border-l sm:border-t-0 sm:pt-0">
                  <button type="button" disabled className="rounded-full bg-curtain px-6 py-1.5 text-sm font-extrabold text-white opacity-70" title="Demo booking only">
                    View
                  </button>
                  <button type="button" disabled className="px-3 py-1 text-sm font-extrabold text-red-700 opacity-70" title="Demo booking only">
                    Cancel
                  </button>
                </div>
              </article>
            ))}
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
                {pastBookings.map((booking) => (
                  <tr key={booking.movie} className="border-t border-ink/10">
                    <td className="px-4 py-2.5 font-semibold">{booking.movie}</td>
                    <td className="px-4 py-2.5">{booking.date}</td>
                    <td className="px-4 py-2.5">{booking.seats}</td>
                    <td className={`px-4 py-2.5 font-extrabold ${booking.status === "Watched" ? "text-green-700" : "text-dim"}`}>
                      {booking.status}
                    </td>
                  </tr>
                ))}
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
          <p className="mt-3 text-xs text-dim">Sample booking information for preview.</p>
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
