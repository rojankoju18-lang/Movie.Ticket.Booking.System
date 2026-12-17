import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

export default function MainLayout() {
  const { pathname } = useLocation();
  const isDashboard = pathname === "/dashboard" || pathname === "/dashboard/";

  return (
    <div className="flex min-h-screen flex-col">
      {!isDashboard && <Navbar />}
      <div className="flex-1">
        <Outlet />
      </div>
      {!isDashboard && <Footer />}
    </div>
  );
}