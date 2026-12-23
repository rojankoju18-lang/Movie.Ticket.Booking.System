import { Link, NavLink } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-velvet/80 backdrop-blur-lg">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-marquee text-lg text-velvet shadow-lg shadow-marquee/30">★</span>
          <span className="font-display text-3xl font-extrabold uppercase tracking-wide text-white">
            Star<span className="text-marquee">Flix</span>
          </span>
        </Link>

        <nav className="flex items-center gap-2 text-sm font-bold text-white sm:gap-3">
          <NavLink
            to="/movies"
            className={({ isActive }) =>
              `rounded-full px-4 py-2 transition hover:bg-white/10 ${isActive ? "bg-white/10 text-marquee" : ""}`
            }
          >
            Movies
          </NavLink>
          {user ? (
            <>
              {user.role === "admin" && (
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `rounded-full px-4 py-2 transition hover:bg-white/10 ${isActive ? "bg-white/10 text-marquee" : ""}`
                  }
                >
                  Admin panel
                </NavLink>
              )}
              <NavLink
                to="/dashboard"
                className={({ isActive }) =>
                  `rounded-full px-4 py-2 transition hover:bg-white/10 ${isActive ? "bg-white/10 text-marquee" : ""}`
                }
              >
                My bookings
              </NavLink>
              <span className="hidden items-center gap-2 sm:flex">
                <span className="grid size-8 place-items-center rounded-full bg-marquee text-velvet">
                  {user.name.charAt(0).toUpperCase()}
                </span>
              </span>
              <button onClick={logout} className="rounded-full border border-white/30 px-4 py-2 transition hover:bg-white/10">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-full px-4 py-2 transition hover:bg-white/10">Log in</Link>
              <Link to="/register" className="rounded-full bg-button px-5 py-2 text-white transition hover:brightness-110">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}