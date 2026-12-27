import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useAuth from "../hooks/useAuth.js";
import { getMovies } from "../services/movieService.js";
import { createBooking, getMyBookings } from "../services/bookingService.js";
import { createScreening, deleteScreening, getAdminScreenings, getScreenings } from "../services/screeningService.js";
import { getErrors } from "../utils/getError.js";

const emptyScreening = {
  movieId: "", cinema: "", auditorium: "", startsAt: "", ticketPrice: "", currency: "", capacity: "",
};

export default function Dashboard() {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [movies, setMovies] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [moviesLoading, setMoviesLoading] = useState(true);
  const [moviesError, setMoviesError] = useState("");
  const [bookings, setBookings] = useState(null);
  const [bookingsError, setBookingsError] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [profileName, setProfileName] = useState(user.name);
  const [profileEmail, setProfileEmail] = useState(user.email);
  const [profileErrors, setProfileErrors] = useState({ fields: {}, general: "" });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [bookingMovie, setBookingMovie] = useState(null);
  const [screenings, setScreenings] = useState([]);
  const [screeningsLoading, setScreeningsLoading] = useState(false);
  const [selectedScreening, setSelectedScreening] = useState("");
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [bookingError, setBookingError] = useState("");
  const [bookingSaving, setBookingSaving] = useState(false);
  const [adminScreenings, setAdminScreenings] = useState([]);
  const [adminScreeningsLoading, setAdminScreeningsLoading] = useState(true);
  const [adminMovies, setAdminMovies] = useState([]);
  const [adminMoviesLoading, setAdminMoviesLoading] = useState(true);
  const [adminMoviesError, setAdminMoviesError] = useState("");
  const [adminScreeningForm, setAdminScreeningForm] = useState(emptyScreening);
  const [adminScreeningsError, setAdminScreeningsError] = useState("");
  const [adminScreeningMessage, setAdminScreeningMessage] = useState("");

  const memberSince = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : "";
  const firstName = user.name.split(" ")[0];
  const filteredMovies = movies.filter((movie) =>
    movie.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );
  const activeScreening = screenings.find((screening) => screening._id === selectedScreening);

  const loadBookings = async () => {
    const { data } = await getMyBookings();
    setBookings(data.bookings);
  };

  const loadAdminScreenings = async () => {
    setAdminScreeningsLoading(true);
    try {
      const { data } = await getAdminScreenings();
      setAdminScreenings(data.screenings);
    } finally {
      setAdminScreeningsLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getMovies()
      .then(({ data }) => {
        if (active) setMovies(data.movies);
      })
      .catch(() => {
        if (active) setMoviesError("We couldn't load movies from the database.");
      })
      .finally(() => {
        if (active) setMoviesLoading(false);
      });
    getMyBookings()
      .then(({ data }) => {
        if (active) setBookings(data.bookings);
      })
      .catch(() => {
        if (active) setBookingsError("We couldn't load your bookings from the database.");
      });
    if (user.role === "admin") {
      getMovies()
        .then(({ data }) => {
          if (active) setAdminMovies(data.movies);
        })
        .catch(() => {
          if (active) setAdminMoviesError("We couldn't load movies for screening management.");
        })
        .finally(() => {
          if (active) setAdminMoviesLoading(false);
        });
      getAdminScreenings()
        .then(({ data }) => {
          if (active) setAdminScreenings(data.screenings);
        })
        .catch(() => {
          if (active) setAdminScreeningsError("We couldn't load screenings from the database.");
        })
        .finally(() => {
          if (active) setAdminScreeningsLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [user.role]);

  const openBooking = async (movie) => {
    setBookingMovie(movie);
    setScreenings([]);
    setSelectedScreening("");
    setSelectedSeats([]);
    setBookingError("");
    setScreeningsLoading(true);
    try {
      const { data } = await getScreenings(movie._id);
      setScreenings(data.screenings);
    } catch {
      setBookingError("We couldn't load available screenings from the database.");
    } finally {
      setScreeningsLoading(false);
    }
  };

  const submitBooking = async () => {
    if (!selectedScreening || !selectedSeats.length) {
      setBookingError("Select a screening and at least one available seat.");
      return;
    }
    setBookingSaving(true);
    setBookingError("");
    try {
      await createBooking({ screeningId: selectedScreening, seats: selectedSeats });
      setBookingMovie(null);
      loadBookings().catch(() => setBookingsError("Booking was saved, but your history could not be refreshed."));
    } catch (error) {
      setBookingError(getErrors(error).general);
      if (activeScreening) {
        try {
          const { data } = await getScreenings(bookingMovie._id);
          setScreenings(data.screenings);
          setSelectedSeats([]);
        } catch {
          setBookingError("Booking failed, and screening availability could not be refreshed.");
        }
      }
    } finally {
      setBookingSaving(false);
    }
  };

  const submitProfile = async (event) => {
    event.preventDefault();
    const fields = {};
    if (profileName.trim().length < 2 || profileName.trim().length > 50) {
      fields.name = "Name must be between 2 and 50 characters";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileEmail.trim())) {
      fields.email = "Enter a valid email address";
    }
    if (Object.keys(fields).length) {
      setProfileErrors({ fields, general: "" });
      return;
    }

    setProfileSaving(true);
    setProfileErrors({ fields: {}, general: "" });
    try {
      await updateProfile({ name: profileName.trim(), email: profileEmail.trim() });
      setProfileOpen(false);
      setProfileSaved(true);
    } catch (error) {
      setProfileErrors(getErrors(error));
    } finally {
      setProfileSaving(false);
    }
  };

  const submitScreening = async (event) => {
    event.preventDefault();
    setAdminScreeningsError("");
    setAdminScreeningMessage("");
    try {
      await createScreening({
        ...adminScreeningForm,
        startsAt: new Date(adminScreeningForm.startsAt).toISOString(),
        ticketPrice: Number(adminScreeningForm.ticketPrice),
        currency: adminScreeningForm.currency.trim().toUpperCase(),
        capacity: Number(adminScreeningForm.capacity),
      });
      setAdminScreeningForm(emptyScreening);
      setAdminScreeningMessage("Screening saved to the database.");
      await loadAdminScreenings();
    } catch (error) {
      setAdminScreeningsError(getErrors(error).general);
    }
  };

  const removeScreening = async (screeningId) => {
    setAdminScreeningsError("");
    setAdminScreeningMessage("");
    try {
      await deleteScreening(screeningId);
      setAdminScreeningMessage("Screening deleted.");
      await loadAdminScreenings();
    } catch (error) {
      setAdminScreeningsError(getErrors(error).general);
    }
  };

  return (
    <div className="min-h-screen bg-screen md:flex">
      <aside className="shrink-0 bg-velvet px-4 py-4 text-white md:sticky md:top-0 md:flex md:h-screen md:w-48 md:flex-col md:px-4 md:py-6 lg:w-52">
        <Link to="/" className="mb-4 flex items-center gap-2 px-2 md:mb-8">
          <span className="grid size-9 place-items-center rounded-lg bg-marquee text-xl font-extrabold text-velvet" aria-hidden="true">★</span>
          <span className="font-display text-2xl font-extrabold uppercase tracking-wide text-marquee">StarFlix</span>
        </Link>
        <nav aria-label="Dashboard" className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:flex md:flex-col md:overflow-visible">
          <DashboardNavLink href="#dashboard-top" icon="⌂" label="Dashboard" active />
          <DashboardNavLink href="#upcoming-movies" icon="▣" label="Browse Movies" />
          <DashboardNavLink href="#recent-bookings" icon="▤" label="My Bookings" />
          <button type="button" onClick={() => { setProfileName(user.name); setProfileEmail(user.email); setProfileErrors({ fields: {}, general: "" }); setProfileSaved(false); setProfileOpen(true); }}
            className="flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-white/85 transition hover:bg-white/10 md:w-full">
            <span className="w-5 text-center text-lg" aria-hidden="true">♙</span><span>Profile</span>
          </button>
          <Link to="/terms" className="flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-white/85 transition hover:bg-white/10">
            <span className="w-5 shrink-0 text-center text-lg" aria-hidden="true">▤</span><span className="truncate">Terms &amp; Conditions</span>
          </Link>
          <button type="button" onClick={() => { logout(); navigate("/"); }}
            className="flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold text-white/85 transition hover:bg-white/10 md:w-full">
            <span className="w-5 text-center text-lg" aria-hidden="true">⇥</span><span>Log out</span>
          </button>
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-ink/5 bg-screen/95 px-4 py-3 backdrop-blur sm:px-6">
          <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-ink/10 bg-white px-3 py-2 sm:max-w-md">
            <span className="text-xl text-dim" aria-hidden="true">⌕</span>
            <input type="search" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search movies..." aria-label="Search movies"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-dim" />
          </label>
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-full bg-curtain font-extrabold text-white">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <span className="max-w-36 truncate text-sm font-bold">{user.name}</span>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
      <section id="dashboard-top" className="relative overflow-hidden rounded-2xl bg-linear-to-r from-velvet via-velvet to-curtain px-6 py-9 text-white sm:px-9 sm:py-11">
        <div className="pointer-events-none absolute -right-10 -top-20 size-72 rounded-full bg-marquee/15 blur-3xl" />
        <div className="relative max-w-2xl">
          <p className="font-extrabold uppercase tracking-widest text-marquee">Welcome back,</p>
          <h1 className="mt-1 font-display text-5xl font-extrabold uppercase tracking-wide sm:text-6xl">{firstName}!</h1>
          <p className="mt-2 text-white/75">Ready to watch something amazing?</p>
          <a href="#upcoming-movies" className="mt-5 inline-flex items-center gap-2 rounded-full bg-button px-6 py-3 font-extrabold text-white transition hover:brightness-110">
            Browse movies <span aria-hidden="true">→</span>
          </a>
        </div>
        <span className="pointer-events-none absolute bottom-0 right-8 hidden font-display text-8xl font-extrabold uppercase text-white/10 md:block" aria-hidden="true">
          StarFlix
        </span>
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(280px,0.75fr)]">
        <section id="upcoming-movies" aria-labelledby="movies-heading" className="min-w-0">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 id="movies-heading" className="font-display text-3xl font-extrabold uppercase text-velvet">Movies</h2>
            <span className="text-sm font-bold text-dim">{moviesLoading ? "Loading…" : movies.length ? `${movies.length} movies` : ""}</span>
          </div>
          {moviesError && <p role="alert" className="mb-3 rounded-xl bg-red-50 p-4 text-sm text-red-700">{moviesError}</p>}
          {moviesLoading ? (
            <p className="rounded-2xl bg-white p-7 text-center text-dim ring-1 ring-ink/10">Loading movies…</p>
          ) : moviesError ? null : movies.length === 0 ? (
            <div className="rounded-2xl bg-white p-7 text-center ring-1 ring-ink/10">
              <p className="font-semibold">No movies are showing right now.</p>
            </div>
          ) : filteredMovies.length === 0 ? (
            <div className="rounded-2xl bg-white p-7 text-center ring-1 ring-ink/10">
              <p className="font-semibold">No movies match “{searchQuery}”.</p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {filteredMovies.map((movie) => (
                <article key={movie._id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-ink/10">
                  {movie.posterUrl ? (
                    <img src={movie.posterUrl} alt={`${movie.title} poster`} className="h-48 w-full object-cover" />
                  ) : (
                    <div className="grid h-48 place-items-center bg-linear-to-br from-velvet to-curtain text-5xl text-marquee" aria-label="No poster available">★</div>
                  )}
                  <div className="p-3">
                    <div className="flex min-h-11 items-start justify-between gap-2">
                      <h3 className="line-clamp-2 font-extrabold leading-snug">{movie.title}</h3>
                      <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${movie.status === "comingSoon" ? "bg-marquee/25 text-amber-900" : "bg-emerald-100 text-emerald-800"}`}>
                        {movie.status === "comingSoon" ? "Coming soon" : "Now showing"}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-dim">{movie.genre} · {movie.duration} min</p>
                    {movie.status === "nowShowing" ? (
                      <button type="button" onClick={() => openBooking(movie)} className="mt-3 block w-full rounded-full bg-button px-3 py-2 text-center text-sm font-bold text-white transition hover:bg-velvet">
                        Book tickets
                      </button>
                    ) : (
                      <p className="mt-3 rounded-full bg-screen px-3 py-2 text-center text-sm font-bold text-dim">
                        Not available to book yet
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="quick-actions-heading" className="self-start rounded-2xl bg-white p-5 ring-1 ring-ink/10">
          <h2 id="quick-actions-heading" className="font-display text-3xl font-extrabold text-velvet">
            <span className="mr-2 text-marquee" aria-hidden="true">✦</span>Quick actions
          </h2>
          <div className="mt-4 grid gap-3">
            <ActionButton href="#upcoming-movies" icon="▣" title="Book a ticket" description="Choose a movie and screening" />
            <ActionButton href="#recent-bookings" icon="▤" title="View my bookings" description="Your saved tickets" />
            <button type="button" onClick={() => { setProfileName(user.name); setProfileEmail(user.email); setProfileErrors({ fields: {}, general: "" }); setProfileSaved(false); setProfileOpen(true); }} className="flex items-center gap-3 rounded-xl bg-light-blue p-3 text-left transition hover:bg-marquee/20">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-curtain text-xl text-white" aria-hidden="true">●</span>
              <span className="min-w-0 flex-1">
                <span className="block font-extrabold">Update profile</span>
                <span className="block truncate text-xs text-dim">Manage your account details</span>
              </span>
              <span className="font-bold text-curtain" aria-hidden="true">›</span>
            </button>
          </div>
        </section>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.8fr)_minmax(280px,0.75fr)]">
        <section id="recent-bookings" aria-labelledby="bookings-heading" className="rounded-2xl bg-white p-5 ring-1 ring-ink/10">
          <div className="flex items-center justify-between gap-3">
            <h2 id="bookings-heading" className="font-display text-3xl font-extrabold text-velvet">
              <span className="mr-2 text-curtain" aria-hidden="true">▣</span>Your bookings
            </h2>
            {bookings && <span className="text-sm font-bold text-dim">{bookings.length} total</span>}
          </div>
          {bookingsError && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{bookingsError}</p>}
          {bookings === null && !bookingsError ? (
            <p className="mt-4 rounded-xl bg-screen px-5 py-7 text-center text-dim">Loading bookings…</p>
          ) : bookingsError ? null : bookings.length === 0 ? (
            <div className="mt-4 rounded-xl bg-screen px-5 py-7 text-center">
              <p className="font-semibold">No bookings are stored for your account.</p>
              <p className="mt-1 text-sm text-dim">When you book a screening, it will appear here.</p>
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-ink/10">
              {bookings.map((booking) => (
                <li key={booking._id} className="flex flex-col gap-4 py-4 first:pt-0 sm:flex-row sm:items-center">
                  {booking.posterUrl ? (
                    <img src={booking.posterUrl} alt={`${booking.movieTitle} poster`} className="h-24 w-20 rounded-xl object-cover" />
                  ) : (
                    <div className="grid h-24 w-20 shrink-0 place-items-center rounded-xl bg-velvet text-3xl text-marquee" aria-label="No poster available">★</div>
                  )}
                  <div className="min-w-0 flex-1">
                    <h3 className="font-extrabold">{booking.movieTitle}</h3>
                    <p className="mt-1 text-sm text-dim">
                      {new Date(booking.startsAt).toLocaleString()} · {booking.cinema}, {booking.auditorium}
                    </p>
                    <p className="mt-1 text-sm text-dim">Seats: {booking.seats.join(", ")}</p>
                  </div>
                  <div className="shrink-0 text-left sm:text-right">
                    <p className="font-extrabold">{booking.totalPrice.toLocaleString()} {booking.currency}</p>
                    <p className="text-xs text-dim">Booking saved</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="account-overview-heading" className="rounded-2xl bg-white p-5 ring-1 ring-ink/10">
          <div className="flex items-center justify-between gap-2">
            <h2 id="account-overview-heading" className="font-display text-3xl font-extrabold text-velvet">
              <span className="mr-2 text-curtain" aria-hidden="true">●</span>Account overview
            </h2>
            <button type="button" onClick={() => { setProfileName(user.name); setProfileEmail(user.email); setProfileErrors({ fields: {}, general: "" }); setProfileSaved(false); setProfileOpen(true); }} className="shrink-0 text-sm font-extrabold text-curtain hover:underline">Edit profile</button>
          </div>
          {profileSaved && <p role="status" className="mt-3 text-sm font-semibold text-emerald-700">Profile updated.</p>}
          <div className="mt-4 flex items-center gap-3 border-b border-ink/10 pb-4">
            <div className="grid size-12 shrink-0 place-items-center rounded-full bg-curtain font-display text-2xl font-extrabold text-white">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate font-extrabold">{user.name}</p>
              <p className="truncate text-sm text-dim">{user.email}</p>
            </div>
          </div>
          <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3 text-sm">
            <div>
              <dt className="text-dim">Account type</dt>
              <dd className="font-bold">{user.role === "admin" ? "Administrator" : "Standard member"}</dd>
            </div>
            {memberSince && (
              <div>
                <dt className="text-dim">Member since</dt>
                <dd className="font-bold">{memberSince}</dd>
              </div>
            )}
            {bookings && (
              <div>
                <dt className="text-dim">Total bookings</dt>
                <dd className="font-bold">{bookings.length}</dd>
              </div>
            )}
          </dl>
        </section>
      </div>

      {user.role === "admin" && (
        <AdminScreenings
          movies={adminMovies}
          screenings={adminScreenings}
          loading={adminScreeningsLoading}
          moviesLoading={adminMoviesLoading}
          movieError={adminMoviesError}
          form={adminScreeningForm}
          setForm={setAdminScreeningForm}
          error={adminScreeningsError}
          message={adminScreeningMessage}
          onSubmit={submitScreening}
          onDelete={removeScreening}
        />
      )}

      {profileOpen && (
        <Modal title="Edit profile" onClose={() => setProfileOpen(false)}>
          <form onSubmit={submitProfile} noValidate>
            {profileErrors.general && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{profileErrors.general}</p>}
            <TextField label="Full name" value={profileName} onChange={setProfileName} error={profileErrors.fields.name} autoComplete="name" />
            <TextField label="Email address" type="email" value={profileEmail} onChange={setProfileEmail} error={profileErrors.fields.email} autoComplete="email" />
            <div className="mt-5 flex gap-3">
              <button type="submit" disabled={profileSaving} className="rounded-full bg-button px-5 py-2.5 font-bold text-white disabled:opacity-60">
                {profileSaving ? "Saving…" : "Save changes"}
              </button>
              <button type="button" onClick={() => setProfileOpen(false)} className="rounded-full border border-ink/20 px-5 py-2.5 font-bold">
                Cancel
              </button>
            </div>
          </form>
        </Modal>
      )}

      {bookingMovie && (
        <Modal title={`Book ${bookingMovie.title}`} onClose={() => setBookingMovie(null)}>
          {bookingError && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{bookingError}</p>}
          {screeningsLoading ? (
            <p className="py-4 text-center text-dim">Loading screenings from the database…</p>
          ) : screenings.length === 0 ? (
            bookingError ? null : <p className="rounded-lg bg-screen p-4 text-sm text-dim">No future screenings have been scheduled for this movie.</p>
          ) : (
            <>
              <label className="block text-sm font-bold">
                Screening
                <select
                  value={selectedScreening}
                  onChange={(event) => { setSelectedScreening(event.target.value); setSelectedSeats([]); }}
                  className="mt-1 w-full rounded-lg border border-ink/20 bg-white px-3 py-2 font-normal"
                >
                  <option value="">Select a screening</option>
                  {screenings.map((screening) => (
                    <option key={screening._id} value={screening._id}>
                      {new Date(screening.startsAt).toLocaleString()} · {screening.cinema}, {screening.auditorium} · {screening.ticketPrice} {screening.currency}
                    </option>
                  ))}
                </select>
              </label>
              {activeScreening && (
                <>
                  <div className="mt-5">
                    <p className="text-sm font-bold">Select seats (up to 8)</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {activeScreening.seatLabels.map((seat) => {
                        const booked = activeScreening.bookedSeats.includes(seat);
                        const selected = selectedSeats.includes(seat);
                        return (
                          <button
                            key={seat}
                            type="button"
                            disabled={booked || (!selected && selectedSeats.length >= 8)}
                            onClick={() => setSelectedSeats((current) => {
                              if (current.includes(seat)) return current.filter((value) => value !== seat);
                              return current.length < 8 ? [...current, seat] : current;
                            })}
                            aria-pressed={selected}
                            className={`min-w-10 rounded-lg border px-2 py-1.5 text-sm font-bold disabled:cursor-not-allowed disabled:bg-ink/10 disabled:text-dim ${selected ? "border-curtain bg-curtain text-white" : "border-ink/20 hover:border-curtain"}`}
                          >
                            {seat}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <p className="mt-5 font-bold">
                    {selectedSeats.length} seat{selectedSeats.length === 1 ? "" : "s"} · {(activeScreening.ticketPrice * selectedSeats.length).toLocaleString()} {activeScreening.currency}
                  </p>
                </>
              )}
              <button type="button" onClick={submitBooking} disabled={bookingSaving || !activeScreening || !selectedSeats.length}
                className="mt-5 w-full rounded-full bg-button px-5 py-3 font-bold text-white disabled:opacity-50">
                {bookingSaving ? "Saving booking…" : "Save booking"}
              </button>
            </>
          )}
        </Modal>
      )}
        </main>
      </div>
    </div>
  );
}

function DashboardNavLink({ href, icon, label, active = false }) {
  return (
    <a href={href} aria-current={active ? "page" : undefined}
      className={`flex min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition md:w-full ${active ? "bg-curtain text-white" : "text-white/85 hover:bg-white/10"}`}>
      <span className="w-5 shrink-0 text-center text-lg" aria-hidden="true">{icon}</span>
      <span className="truncate">{label}</span>
    </a>
  );
}

function ActionButton({ href, icon, title, description }) {
  return (
    <a href={href} className="flex items-center gap-3 rounded-xl bg-light-blue p-3 transition hover:bg-marquee/20">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-curtain text-xl text-white" aria-hidden="true">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-extrabold">{title}</span>
        <span className="block truncate text-xs text-dim">{description}</span>
      </span>
      <span className="font-bold text-curtain" aria-hidden="true">›</span>
    </a>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-velvet/70 p-4" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section role="dialog" aria-modal="true" aria-labelledby="dashboard-modal-title" className="my-auto max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between gap-4">
          <h2 id="dashboard-modal-title" className="font-display text-3xl font-extrabold text-velvet">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close dialog" className="grid size-9 place-items-center rounded-full hover:bg-screen">×</button>
        </div>
        {children}
      </section>
    </div>
  );
}

function TextField({ label, value, onChange, error, type = "text", autoComplete }) {
  return (
    <label className="mb-4 block text-sm font-bold">
      {label}
      <input type={type} autoComplete={autoComplete} value={value} onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)} required className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 font-normal" />
      {error && <span className="mt-1 block font-normal text-red-600">{error}</span>}
    </label>
  );
}

function AdminScreenings({ movies, screenings, loading, moviesLoading, movieError, form, setForm, error, message, onSubmit, onDelete }) {
  const changeField = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  return (
    <section className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-ink/10 sm:p-6">
      <h2 className="font-display text-3xl font-extrabold text-velvet">Manage screenings</h2>
      <p className="mt-1 text-sm text-dim">Enter real showtimes and ticket information. Customers can book once a screening is saved.</p>
      {movieError && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{movieError}</p>}
      {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
      {message && <p role="status" className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">{message}</p>}
      <form onSubmit={onSubmit} className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-bold">
          Movie
          <select name="movieId" value={form.movieId} onChange={changeField} required disabled={moviesLoading || Boolean(movieError)} className="mt-1 w-full rounded-lg border border-ink/20 bg-white px-3 py-2 font-normal disabled:bg-screen">
            <option value="">Select a movie</option>
            {movies.map((movie) => <option key={movie._id} value={movie._id}>{movie.title}</option>)}
          </select>
        </label>
        <TextField label="Cinema" value={form.cinema} onChange={(value) => setForm((current) => ({ ...current, cinema: value }))} />
        <TextField label="Auditorium" value={form.auditorium} onChange={(value) => setForm((current) => ({ ...current, auditorium: value }))} />
        <label className="text-sm font-bold">
          Date and time
          <input type="datetime-local" name="startsAt" value={form.startsAt} onChange={changeField} min={toLocalDateTimeValue(new Date())} required className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 font-normal" />
        </label>
        <label className="text-sm font-bold">
          Ticket price
          <input type="number" name="ticketPrice" value={form.ticketPrice} onChange={changeField} min="0" step="0.01" required className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 font-normal" />
        </label>
        <label className="text-sm font-bold">
          Currency code
          <input type="text" name="currency" value={form.currency} onChange={changeField} minLength="3" maxLength="3" pattern="[A-Za-z]{3}" required className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 font-normal uppercase" />
        </label>
        <label className="text-sm font-bold">
          Seat capacity
          <input type="number" name="capacity" value={form.capacity} onChange={changeField} min="1" max="500" step="1" required className="mt-1 w-full rounded-lg border border-ink/20 px-3 py-2 font-normal" />
        </label>
        <div className="sm:col-span-2">
          <button disabled={moviesLoading || !movies.length || Boolean(movieError)} className="rounded-full bg-button px-6 py-2.5 font-extrabold text-white disabled:opacity-50">Save screening</button>
          {moviesLoading && <p className="mt-2 text-sm text-dim">Loading movies…</p>}
          {!moviesLoading && !movies.length && !movieError && <p className="mt-2 text-sm text-dim">A movie must be stored before adding a screening.</p>}
        </div>
      </form>
      {error ? null : loading ? (
        <p className="mt-4 text-sm text-dim">Loading screenings…</p>
      ) : screenings.length === 0 ? (
        <p className="mt-4 text-sm text-dim">No screenings are stored in the database.</p>
      ) : (
        <ul className="mt-5 divide-y divide-ink/10">
          {screenings.map((screening) => (
            <li key={screening._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div>
                <p className="font-bold">{screening.movie.title} · {screening.cinema}, {screening.auditorium}</p>
                <p className="text-sm text-dim">
                  {new Date(screening.startsAt).toLocaleString()} · {screening.ticketPrice} {screening.currency} · {screening.bookedSeats.length}/{screening.capacity} booked
                </p>
              </div>
              <button type="button" onClick={() => onDelete(screening._id)} className="text-sm font-bold text-red-700 hover:underline">Delete</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function toLocalDateTimeValue(date) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 16);
}
