import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "../layouts/MainLayout.jsx";
import AdminLayout from "../layouts/AdminLayout.jsx";
import Landing from "../pages/Landing.jsx";
import Dashboard from "../pages/Dashboard.jsx";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";
import Terms from "../pages/Terms.jsx";
import useAuth from "../hooks/useAuth.js";
import Movies from "../pages/Movies.jsx";
import AdminOverview from "../pages/admin/AdminOverview.jsx";
import AdminMovies from "../pages/admin/AdminMovies.jsx";

function ComingSoon({ title }) {
  return (
    <main className="mx-auto max-w-7xl px-6 py-16">
      <h1 className="text-4xl font-extrabold text-velvet">{title}</h1>
      <p className="mt-3 text-dim">This section is coming soon.</p>
    </main>
  );
}

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

function AdminRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return user.role === "admin" ? children : <Navigate to="/dashboard" replace />;
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* Admin panel has its own layout (sidebar), so it sits outside MainLayout */}
      <Route path="admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
        <Route index element={<AdminOverview />} />
        <Route path="movies" element={<AdminMovies />} />
      </Route>

      <Route element={<MainLayout />}>
        <Route index element={<Landing />} />
        <Route path="dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="terms" element={<Terms />} />
        <Route path="cinemas" element={<ComingSoon title="Cinemas" />} />
        <Route path="movies" element={<Movies />} />
        <Route path="offers" element={<ComingSoon title="Offers" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}