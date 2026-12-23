import { useEffect, useState } from "react";
import FormInput from "../FormInput.jsx";
import { getErrors } from "../../utils/getError.js";

const MAX_POSTER_SIZE = 2 * 1024 * 1024; // 2 MB, same limit as the backend
const POSTER_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ratings = ["G", "PG", "PG-13", "R", "M"];

const toValues = (movie) => ({
  title: movie?.title ?? "",
  genre: movie?.genre ?? "",
  duration: movie ? String(movie.duration) : "",
  rating: movie?.rating ?? "",
  releaseDate: movie?.releaseDate ? movie.releaseDate.slice(0, 10) : "",
  description: movie?.description ?? "",
});

export default function MovieForm({ movie, onSubmit, onCancel }) {
  const isEditing = Boolean(movie);
  const [values, setValues] = useState(() => toValues(movie));
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [errors, setErrors] = useState({ fields: {}, general: "" });
  const [saving, setSaving] = useState(false);

  // Free the temporary preview URL when it changes or the form closes
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
  };

  const handleFile = (event) => {
    const chosen = event.target.files[0];
    if (!chosen) return;

    let message = "";
    if (!POSTER_TYPES.includes(chosen.type)) message = "Poster must be a JPG, PNG or WEBP image";
    else if (chosen.size > MAX_POSTER_SIZE) message = "Poster must be 2 MB or smaller";

    if (message) {
      setFile(null);
      setPreview("");
      setErrors((current) => ({ ...current, fields: { ...current.fields, poster: message } }));
      event.target.value = "";
      return;
    }
    setFile(chosen);
    setPreview(URL.createObjectURL(chosen));
    setErrors((current) => ({ ...current, fields: { ...current.fields, poster: "" } }));
  };

  const validate = () => {
    const fields = {};
    const title = values.title.trim();
    const duration = Number(values.duration);

    if (!title) fields.title = "Title is required";
    else if (title.length > 100) fields.title = "Title must not exceed 100 characters";
    if (!values.genre.trim()) fields.genre = "Genre is required";
    if (!values.duration) fields.duration = "Duration is required";
    else if (!Number.isInteger(duration) || duration < 1 || duration > 500) fields.duration = "Duration must be between 1 and 500 minutes";
    if (!values.rating) fields.rating = "Choose a rating";
    if (!values.description.trim()) fields.description = "Description is required";
    if (!isEditing && !file) fields.poster = "Add a poster image";
    return fields;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const fields = validate();
    if (Object.keys(fields).length) return setErrors({ fields, general: "" });

    // multipart/form-data, because a file is included
    const data = new FormData();
    Object.entries(values).forEach(([key, value]) => {
      if (value !== "") data.append(key, typeof value === "string" ? value.trim() : value);
    });
    if (file) data.append("poster", file);

    setSaving(true);
    try {
      await onSubmit(data);
    } catch (error) {
      setErrors(getErrors(error));
      setSaving(false);
    }
  };

  const currentPoster = preview || movie?.posterUrl || "";

  return (
    <form onSubmit={handleSubmit} noValidate>
      {errors.general && <p role="alert" className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-red-700">{errors.general}</p>}

      <div className="grid gap-6 md:grid-cols-[13rem_1fr]">
        {/* Poster picker: the invisible file input covers the whole box, so click and drag-and-drop both work */}
        <div>
          <p className="mb-1.5 text-sm font-bold">Poster</p>
          <div className="relative">
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile}
              aria-label="Choose poster image" aria-describedby="poster-help"
              className="peer absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0" />
            <div className={`grid aspect-[2/3] place-items-center overflow-hidden rounded-2xl border-2 border-dashed bg-screen text-center transition peer-hover:border-curtain peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-marquee ${errors.fields.poster ? "border-red-500" : "border-ink/20"}`}>
              {currentPoster ? (
                <img src={currentPoster} alt="Poster preview" className="size-full object-cover" />
              ) : (
                <span className="px-4 text-sm text-dim">
                  <span className="mb-2 block text-4xl text-curtain" aria-hidden="true">⇪</span>
                  Click or drop an image here
                </span>
              )}
            </div>
          </div>
          <p id="poster-help" className="mt-2 text-xs text-dim">
            JPG, PNG or WEBP, up to 2 MB.{isEditing && " Leave empty to keep the current poster."}
          </p>
          {errors.fields.poster && <p className="mt-1 text-sm text-red-600">{errors.fields.poster}</p>}
        </div>

        <div>
          <FormInput label="Title" name="title" value={values.title} onChange={handleChange} error={errors.fields.title} placeholder="e.g. Harbour Lights" />
          <div className="grid gap-x-4 sm:grid-cols-2">
            <FormInput label="Genre" name="genre" value={values.genre} onChange={handleChange} error={errors.fields.genre} placeholder="Drama" />
            <FormInput label="Duration (minutes)" name="duration" type="number" min="1" max="500" value={values.duration} onChange={handleChange} error={errors.fields.duration} placeholder="108" />
          </div>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <div className="mb-4">
              <label htmlFor="rating" className="mb-1.5 block text-sm font-bold">Rating</label>
              <select id="rating" name="rating" value={values.rating} onChange={handleChange} aria-invalid={!!errors.fields.rating}
                className={`w-full rounded-xl border-2 bg-white px-4 py-3 outline-none transition focus:ring-4 ${errors.fields.rating ? "border-red-500 focus:ring-red-500/15" : "border-ink/10 focus:border-curtain focus:ring-curtain/15"}`}>
                <option value="">Choose…</option>
                {ratings.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
              {errors.fields.rating && <p className="mt-1.5 text-sm text-red-600">{errors.fields.rating}</p>}
            </div>
            <FormInput label="Release date (optional)" name="releaseDate" type="date" value={values.releaseDate} onChange={handleChange} error={errors.fields.releaseDate} />
          </div>
          <div className="mb-1">
            <label htmlFor="description" className="mb-1.5 block text-sm font-bold">Description</label>
            <textarea id="description" name="description" rows="4" value={values.description} onChange={handleChange}
              aria-invalid={!!errors.fields.description} placeholder="What is the movie about?"
              className={`w-full rounded-xl border-2 bg-white px-4 py-3 outline-none transition focus:ring-4 ${errors.fields.description ? "border-red-500 focus:ring-red-500/15" : "border-ink/10 focus:border-curtain focus:ring-curtain/15"}`} />
            {errors.fields.description && <p className="mt-1.5 text-sm text-red-600">{errors.fields.description}</p>}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-ink/10 pt-5">
        <button type="button" onClick={onCancel} className="rounded-full border border-ink/20 px-6 py-2.5 font-bold transition hover:bg-screen">
          Cancel
        </button>
        <button disabled={saving} className="rounded-full bg-button px-7 py-2.5 font-extrabold text-white transition hover:brightness-110 disabled:opacity-60">
          {saving ? "Saving…" : isEditing ? "Save changes" : "Add movie"}
        </button>
      </div>
    </form>
  );
}