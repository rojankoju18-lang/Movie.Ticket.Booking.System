import { useState } from "react";
import { Link } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";

const links = [
  { to: "/cinemas", label: "Cinemas" },
  { to: "/movies", label: "Movies" },
];

function UserIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-7 fill-current" aria-hidden="true">
      <circle cx="12" cy="7.5" r="4.5" />
      <path d="M3 21c0-4.4 4-7.5 9-7.5s9 3.1 9 7.5z" />
    </svg>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const [moreOpen, setMoreOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="bg-velvet text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
        <Link to="/" className="flex items-center gap-2 leading-none">
          <span className="text-5xl text-marquee">★</span>
          <span>
            <span className="block text-3xl font-extrabold text-curtain">StarFlix</span>
            <span className="block text-sm font-semibold tracking-[0.35em] text-white/90">CINEMA</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-12 text-xl lg:flex">
          {links.map((l) => (
            <Link key={l.to} to={l.to} className="hover:text-marquee">{l.label}</Link>
          ))}
          {user && <Link to="/dashboard" className="hover:text-marquee">My bookings</Link>}
          {user?.role === "admin" && <Link to="/admin/movies" className="hover:text-marquee">Manage movies</Link>}
          {!user && <Link to="/register" className="hover:text-marquee">Sign up</Link>}
          <div className="relative">
            <button onClick={() => setMoreOpen(!moreOpen)} className="flex items-center gap-2 hover:text-marquee">
              More <span className="text-sm">▼</span>
            </button>
            {moreOpen && (
              <div className="absolute right-0 z-10 mt-3 w-52 rounded-lg bg-white py-2 text-base text-ink shadow-lg">
                <Link to="/terms" onClick={() => setMoreOpen(false)} className="block px-4 py-2 hover:bg-screen">
                  Terms and Conditions
                </Link>
              </div>
            )}
          </div>
        </nav>

        <div className="flex items-center gap-4">
          {user ? (
            <button onClick={logout} className="flex items-center gap-2 text-lg font-extrabold hover:text-marquee">
              <span className="hidden sm:inline">{user.name} · Log out</span> <UserIcon />
            </button>
          ) : (
            <Link to="/login" className="flex items-center gap-2 text-lg font-extrabold hover:text-marquee">
              Login <UserIcon />
            </Link>
          )}
          <button onClick={() => setMenuOpen(!menuOpen)} className="text-2xl lg:hidden" aria-label="Open menu">☰</button>
        </div>
      </div>

      {menuOpen && (
        <nav className="flex flex-col gap-1 border-t border-white/10 px-6 py-4 text-lg lg:hidden">
          {links.map((l) => (
            <Link key={l.to} to={l.to} onClick={() => setMenuOpen(false)} className="py-2">{l.label}</Link>
          ))}
          {user && <Link to="/dashboard" onClick={() => setMenuOpen(false)} className="py-2">My bookings</Link>}
          {user?.role === "admin" && <Link to="/admin/movies" onClick={() => setMenuOpen(false)} className="py-2">Manage movies</Link>}
          {!user && <Link to="/register" onClick={() => setMenuOpen(false)} className="py-2">Sign up</Link>}
          <Link to="/terms" onClick={() => setMenuOpen(false)} className="py-2">Terms and Conditions</Link>
        </nav>
      )}
    </header>
  );
}