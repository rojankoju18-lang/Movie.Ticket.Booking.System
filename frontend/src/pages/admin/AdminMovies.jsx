import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AdminMovieCard from "../../components/admin/AdminMovieCard.jsx";
import Modal from "../../components/admin/Modal.jsx";
import MovieForm from "../../components/admin/MovieForm.jsx";
import { createMovie, deleteMovie, getMovies, updateMovie } from "../../services/movieService.js";
import { releaseMovie, unreleaseMovie } from "../../services/adminService.js";
import { getErrors } from "../../utils/getError.js";

const filters = [
  { value: "all", label: "All" },
  { value: "nowShowing", label: "Now showing" },
  { value: "comingSoon", label: "Coming soon" },
];

export default function AdminMovies() {
  const [params, setParams] = useSearchParams();
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [notice, setNotice] = useState(null); // { type, text, link }
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [formOpen, setFormOpen] = useState(() => params.get("new") === "1");
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let active = true;
    getMovies()
      .then(({ data }) => active && setMovies(data.movies))
      .catch(() => active && setLoadError("Could not load movies. Is the backend running?"))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, []);

  const screeningsLink = { to: "/dashboard", label: "Go to screenings" };
  const flash = (type, text, link = null) => setNotice({ type, text, link });

  const openAdd = () => { setEditing(null); setFormOpen(true); };
  const openEdit = (movie) => { setEditing(movie); setFormOpen(true); };
  const closeForm = () => {
    setFormOpen(false);
    setEditing(null);
    if (params.has("new")) setParams({}, { replace: true });
  };

  // Throws on failure, so MovieForm can show the server's field errors
  const saveMovie = async (formData) => {
    if (editing) {
      const { data } = await updateMovie(editing._id, formData);
      setMovies((list) => list.map((m) => (m._id === data.movie._id ? data.movie : m)));
      flash("success", `"${data.movie.title}" was updated.`);
    } else {
      const { data } = await createMovie(formData);
      setMovies((list) => [data.movie, ...list]);
      flash("success", `"${data.movie.title}" was added as Coming soon. You can release it whenever you're ready.`);
    }
    closeForm();
  };

  const toggleRelease = async (movie) => {
    setBusyId(movie._id);
    setNotice(null);
    try {
      const call = movie.status === "nowShowing" ? unreleaseMovie : releaseMovie;
      const { data } = await call(movie._id);
      setMovies((list) => list.map((m) => (m._id === data.movie._id ? data.movie : m)));
      flash("success", `"${data.movie.title}": ${data.message.toLowerCase()}.`);
    } catch (error) {
      const message = getErrors(error).general;
      flash("error", message);
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    const movie = deleting;
    setDeleting(null);
    try {
      await deleteMovie(movie._id);
      setMovies((list) => list.filter((m) => m._id !== movie._id));
      flash("success", `"${movie.title}" was deleted.`);
    } catch (error) {
      const message = getErrors(error).general;
      flash("error", message, /screening/i.test(message) ? screeningsLink : null);
    }
  };

  const visible = movies.filter((m) =>
    (filter === "all" || m.status === filter) &&
    `${m.title} ${m.genre}`.toLowerCase().includes(query.trim().toLowerCase())
  );
  const countFor = (value) => (value === "all" ? movies.length : movies.filter((m) => m.status === value).length);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-extrabold uppercase tracking-wide text-velvet">Movies</h1>
          <p className="mt-1 text-dim">Add movies, upload posters, and release them when they're ready to sell.</p>
        </div>
        <button onClick={openAdd} className="rounded-full bg-button px-6 py-3 font-extrabold text-white transition hover:brightness-110">
          + Add movie
        </button>
      </div>

      {notice && (
        <div role={notice.type === "error" ? "alert" : "status"}
          className={`mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl p-4 text-sm font-semibold ${notice.type === "error" ? "bg-red-50 text-red-700" : "bg-emerald-50 text-emerald-800"}`}>
          <span>{notice.text}</span>
          <span className="flex items-center gap-4">
            {notice.link && <Link to={notice.link.to} className="font-extrabold underline">{notice.link.label}</Link>}
            <button onClick={() => setNotice(null)} aria-label="Dismiss message" className="text-lg leading-none">✕</button>
          </span>
        </div>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <button key={f.value} onClick={() => setFilter(f.value)} aria-pressed={filter === f.value}
              className={`rounded-full px-4 py-2 text-sm font-bold transition ${filter === f.value ? "bg-velvet text-white" : "bg-white ring-1 ring-ink/10 hover:bg-light-blue"}`}>
              {f.label} <span className={filter === f.value ? "text-marquee" : "text-dim"}>{countFor(f.value)}</span>
            </button>
          ))}
        </div>
        <label className="flex w-full items-center gap-2 rounded-xl border border-ink/10 bg-white px-3 py-2 sm:w-72">
          <span className="text-xl text-dim" aria-hidden="true">⌕</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title or genre"
            aria-label="Search movies" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-dim" />
        </label>
      </div>

      {loading && <p className="mt-8 text-dim">Loading movies…</p>}
      {loadError && <p role="alert" className="mt-8 rounded-xl bg-red-50 p-4 text-red-700">{loadError}</p>}

      {!loading && !loadError && visible.length === 0 && (
        <div className="mt-8 rounded-2xl bg-white p-10 text-center ring-1 ring-ink/10">
          <p className="text-lg font-extrabold">{movies.length === 0 ? "No movies yet" : "No movies match your filters"}</p>
          <p className="mt-1 text-dim">{movies.length === 0 ? "Add your first movie to get started." : "Try another filter or search."}</p>
          {movies.length === 0 && (
            <button onClick={openAdd} className="mt-4 rounded-full bg-button px-6 py-2.5 font-extrabold text-white">+ Add movie</button>
          )}
        </div>
      )}

      <div className="mt-6 grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
        {visible.map((movie) => (
          <AdminMovieCard key={movie._id} movie={movie} busy={busyId === movie._id}
            onToggleRelease={toggleRelease} onEdit={openEdit} onDelete={setDeleting} />
        ))}
      </div>

      <Modal open={formOpen} onClose={closeForm} title={editing ? "Edit movie" : "Add movie"}>
        <MovieForm movie={editing} onSubmit={saveMovie} onCancel={closeForm} />
      </Modal>

      <Modal open={Boolean(deleting)} onClose={() => setDeleting(null)} title="Delete movie?" size="max-w-md">
        <p>
          <strong>{deleting?.title}</strong> and its poster will be removed permanently. This can't be undone.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button onClick={() => setDeleting(null)} className="rounded-full border border-ink/20 px-6 py-2.5 font-bold transition hover:bg-screen">Keep it</button>
          <button onClick={confirmDelete} className="rounded-full bg-red-700 px-6 py-2.5 font-extrabold text-white transition hover:bg-red-800">Delete</button>
        </div>
      </Modal>
    </>
  );
}