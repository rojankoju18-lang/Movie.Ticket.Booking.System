import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-velvet text-white/70">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-8 text-sm">
        <div className="flex items-center gap-2">
          <span className="grid size-7 place-items-center rounded-lg bg-marquee text-velvet">★</span>
          <span>© {new Date().getFullYear()} StarFlix Cinema</span>
        </div>
        <Link to="/terms" className="transition hover:text-marquee">Terms and Conditions</Link>
      </div>
    </footer>
  );
}