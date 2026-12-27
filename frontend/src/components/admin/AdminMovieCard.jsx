export default function AdminMovieCard({ movie, busy, onToggleRelease, onEdit, onDelete }) {
  const released = movie.status === "nowShowing";

  return (
    <article className="flex gap-4 rounded-2xl bg-white p-4 ring-1 ring-ink/10 transition hover:shadow-lg hover:shadow-velvet/10">
      <div className="w-24 shrink-0 sm:w-28">
        {movie.posterUrl ? (
          <img src={movie.posterUrl} alt={`${movie.title} poster`} className="aspect-[2/3] w-full rounded-xl object-cover" />
        ) : (
          <div className="grid aspect-[2/3] w-full place-items-center rounded-xl bg-velvet text-3xl text-marquee" aria-hidden="true">★</div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 truncate text-lg font-extrabold">{movie.title}</h3>
          <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-extrabold ${released ? "bg-emerald-100 text-emerald-800" : "bg-marquee/25 text-amber-900"}`}>
            {released ? "Now showing" : "Coming soon"}
          </span>
        </div>
        <p className="text-sm text-dim">{movie.genre} · {movie.duration} min · {movie.rating}</p>
        <p className="mt-2 line-clamp-2 text-sm">{movie.description}</p>
        {movie.releaseDate && (
          <p className="mt-1 text-xs text-dim">Release date: {new Date(movie.releaseDate).toLocaleDateString([], { dateStyle: "medium" })}</p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
          <button onClick={() => onToggleRelease(movie)} disabled={busy}
            className={`rounded-full px-4 py-1.5 text-sm font-extrabold transition disabled:opacity-60 ${released ? "border-2 border-button text-button hover:bg-button hover:text-white" : "bg-button text-white hover:brightness-110"}`}>
            {busy ? "Working…" : released ? "Unrelease" : "Release"}
          </button>
          <button onClick={() => onEdit(movie)} className="rounded-full border border-ink/20 px-4 py-1.5 text-sm font-bold transition hover:bg-screen">
            Edit
          </button>
          <button onClick={() => onDelete(movie)} className="px-2 py-1.5 text-sm font-bold text-red-700 hover:underline">
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}