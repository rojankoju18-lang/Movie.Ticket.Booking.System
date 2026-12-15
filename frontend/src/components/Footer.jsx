import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-velvet text-white/70">
      <div className="mx-auto flex max-w-7xl flex-wrap justify-between gap-2 px-6 py-6 text-sm">
        <span>© {new Date().getFullYear()} StarFlix Cinema</span>
        <Link to="/terms" className="hover:text-marquee hover:underline">Terms and Conditions</Link>
      </div>
    </footer>
  );
}