import { useEffect, useState } from "react";
import { createMovie, deleteMovie, getMovies, updateMovie } from "../services/movieService.js";
import { getErrors } from "../utils/getError.js";

const emptyMovie = {
  title: "", description: "", genre: "", duration: "", rating: "",
  posterUrl: "", releaseDate: "", status: "nowShowing",
};

export default function AdminMovies() {
  const [movies, setMovies] = useState([]);
  const [form, setForm] = useState(emptyMovie);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadMovies = async () => {
    const { data } = await getMovies();
    setMovies(data.movies);
  };

  useEffect(() => {
    queueMicrotask(() => {
      loadMovies().catch(() => setError("Could not load movies."));
    });
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    try {
      const payload = { ...form, duration: Number(form.duration) };
      if (editingId) await updateMovie(editingId, payload);
      else await createMovie(payload);
      setForm(emptyMovie);
      setEditingId(null);
      setSuccess(editingId ? "Movie updated." : "Movie created.");
      await loadMovies();
    } catch (err) {
      const result = getErrors(err);
      setError(result.general);
    }
  };

  const startEdit = (movie) => {
    setEditingId(movie._id);
    setForm({
      title: movie.title,
      description: movie.description,
      genre: movie.genre,
      duration: String(movie.duration),
      rating: movie.rating,
      posterUrl: movie.posterUrl || "",
      releaseDate: movie.releaseDate ? movie.releaseDate.slice(0, 10) : "",
      status: movie.status,
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this movie?")) return;
    try {
      await deleteMovie(id);
      setSuccess("Movie deleted.");
      await loadMovies();
    } catch (err) {
      setError(getErrors(err).general);
    }
  };

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <h1 className="text-4xl font-extrabold">Movie administration</h1>
      <p className="mt-2 text-dim">Admin-only create, update, and delete controls.</p>
      {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      {success && <p className="mt-4 rounded-lg bg-green-50 p-3 text-green-700">{success}</p>}

      <form onSubmit={handleSubmit} className="mt-6 grid gap-4 rounded-xl bg-white p-5 ring-1 ring-ink/10 md:grid-cols-2">
        <Input label="Title" name="title" value={form.title} onChange={handleChange} required />
        <Input label="Genre" name="genre" value={form.genre} onChange={handleChange} required />
        <label className="md:col-span-2">
          <span className="block text-sm font-extrabold">Description</span>
          <textarea name="description" value={form.description} onChange={handleChange} required rows="3"
            className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2" />
        </label>
        <Input label="Duration (minutes)" name="duration" type="number" value={form.duration} onChange={handleChange} required />
        <Input label="Rating" name="rating" value={form.rating} onChange={handleChange} required />
        <Input label="Poster URL" name="posterUrl" type="url" value={form.posterUrl} onChange={handleChange} />
        <Input label="Release date" name="releaseDate" type="date" value={form.releaseDate} onChange={handleChange} />
        <label>
          <span className="block text-sm font-extrabold">Status</span>
          <select name="status" value={form.status} onChange={handleChange}
            className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2">
            <option value="nowShowing">Now showing</option>
            <option value="comingSoon">Coming soon</option>
          </select>
        </label>
        <div className="flex items-end gap-2 md:col-span-2">
          <button className="rounded-full bg-curtain px-6 py-2.5 font-extrabold text-white">
            {editingId ? "Update movie" : "Create movie"}
          </button>
          {editingId && (
            <button type="button" onClick={() => { setEditingId(null); setForm(emptyMovie); }}
              className="rounded-full border border-ink/20 px-6 py-2.5 font-extrabold">
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="mt-8 overflow-x-auto rounded-xl bg-white ring-1 ring-ink/10">
        <table className="w-full min-w-[700px] text-left text-sm">
          <thead><tr className="border-b border-ink/10 text-dim">
            <th className="px-4 py-3">Title</th><th className="px-4 py-3">Genre</th>
            <th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th>
          </tr></thead>
          <tbody>
            {movies.map((movie) => (
              <tr key={movie._id} className="border-b border-ink/10 last:border-0">
                <td className="px-4 py-3 font-semibold">{movie.title}</td>
                <td className="px-4 py-3">{movie.genre}</td>
                <td className="px-4 py-3">{movie.status}</td>
                <td className="px-4 py-3">
                  <button onClick={() => startEdit(movie)} className="mr-3 font-extrabold text-curtain">Edit</button>
                  <button onClick={() => handleDelete(movie._id)} className="font-extrabold text-red-700">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}

function Input({ label, ...props }) {
  return (
    <label>
      <span className="block text-sm font-extrabold">{label}</span>
      <input {...props} className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2" />
    </label>
  );
}
