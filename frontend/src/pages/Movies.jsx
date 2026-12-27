import { useEffect, useState } from "react";
import { getMovies } from "../services/movieService.js";

export default function Movies() {
  const [movies, setMovies] = useState([]);
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getMovies(status === "all" ? undefined : status)
      .then(({ data }) => active && setMovies(data.movies))
      .catch(() => active && setError("Could not load movies."))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [status]);

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-extrabold uppercase tracking-widest text-curtain">Now at StarFlix</p>
          <h1 className="mt-1 text-4xl font-extrabold">Movies</h1>
        </div>
        <select value={status} onChange={(event) => {
          setLoading(true);
          setStatus(event.target.value);
        }}
          className="rounded-lg border border-ink/20 bg-white px-4 py-2 font-semibold">
          <option value="all">All movies</option>
          <option value="nowShowing">Now showing</option>
          <option value="comingSoon">Coming soon</option>
        </select>
      </div>
      {loading && <p className="mt-8 text-dim">Loading movies...</p>}
      {error && <p className="mt-8 rounded-lg bg-red-50 p-4 text-red-700">{error}</p>}
      {!loading && !error && movies.length === 0 && (
        <p className="mt-8 rounded-xl bg-white p-8 text-center text-dim ring-1 ring-ink/10">No movies found.</p>
      )}
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {movies.map((movie) => (
          <article key={movie._id} className="overflow-hidden rounded-xl bg-white ring-1 ring-ink/10">
            {movie.posterUrl ? (
              <img src={movie.posterUrl} alt={movie.title} className="h-64 w-full object-cover" />
            ) : (
              <div className="flex h-64 items-center justify-center bg-velvet text-5xl text-marquee">★</div>
            )}
            <div className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-extrabold">{movie.title}</h2>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${movie.status === "comingSoon" ? "bg-marquee/25 text-amber-900" : "bg-emerald-100 text-emerald-800"}`}>
                  {movie.status === "comingSoon" ? "Coming soon" : "Now showing"}
                </span>
              </div>
              <p className="mt-1 text-sm text-dim">{movie.genre} · {movie.duration} min · {movie.rating}</p>
              <p className="mt-3 line-clamp-3 text-sm">{movie.description}</p>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
