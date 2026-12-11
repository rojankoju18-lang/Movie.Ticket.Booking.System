import { Navigate, Route, Routes } from "react-router-dom";
import MainLayout from "../layouts/MainLayout.jsx";
import Landing from "../pages/Landing.jsx";
import Login from "../pages/Login.jsx";
import Register from "../pages/Register.jsx";
import Terms from "../pages/Terms.jsx";

function ComingSoon({ title }) {
  return (
    <main className="mx-auto max-w-7xl px-6 py-16">
      <h1 className="text-4xl font-extrabold text-velvet">{title}</h1>
      <p className="mt-3 text-dim">This section is coming soon.</p>
    </main>
  );
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route index element={<Landing />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="terms" element={<Terms />} />
        <Route path="cinemas" element={<ComingSoon title="Cinemas" />} />
        <Route path="movies" element={<ComingSoon title="Movies" />} />
        <Route path="offers" element={<ComingSoon title="Offers" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}