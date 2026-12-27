import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

const links = [
  { to: "/admin", label: "Overview", icon: "⌂", end: true },
  { to: "/admin/movies", label: "Movies", icon: "▣" },
  { to: "/dashboard", label: "Screenings", icon: "▤" }, // screenings are managed on the existing dashboard
];

const itemClass = "flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition hover:bg-white/10";

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-screen md:flex">
      <aside className="shrink-0 bg-velvet px-4 py-4 text-white md:sticky md:top-0 md:flex md:h-screen md:w-48 md:flex-col md:py-6 lg:w-56">
        <Link to="/" className="mb-4 flex items-center gap-2 px-2 md:mb-8">
          <span className="grid size-9 place-items-center rounded-lg bg-marquee text-xl font-extrabold text-velvet" aria-hidden="true">★</span>
          <span className="font-display text-2xl font-extrabold uppercase tracking-wide text-marquee">StarFlix</span>
        </Link>

        <nav aria-label="Admin" className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:flex md:flex-col">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end}
              className={({ isActive }) => `${itemClass} ${isActive ? "bg-white/15 text-marquee" : "text-white/85"}`}>
              <span className="w-5 text-center text-lg" aria-hidden="true">{link.icon}</span>
              <span>{link.label}</span>
            </NavLink>
          ))}
          <Link to="/" className={`${itemClass} text-white/85`}>
            <span className="w-5 text-center text-lg" aria-hidden="true">↗</span><span>View website</span>
          </Link>
          <button type="button" onClick={() => { logout(); navigate("/"); }} className={`${itemClass} text-white/85 md:w-full`}>
            <span className="w-5 text-center text-lg" aria-hidden="true">⇥</span><span>Log out</span>
          </button>
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-ink/5 bg-screen/95 px-4 py-3 backdrop-blur sm:px-6">
          <span className="rounded-full bg-marquee/25 px-3 py-1 text-xs font-extrabold uppercase tracking-widest text-amber-900">Admin panel</span>
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-full bg-curtain font-extrabold text-white" aria-hidden="true">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <span className="max-w-40 truncate text-sm font-bold">{user.name}</span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[110rem] px-4 py-6 sm:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}