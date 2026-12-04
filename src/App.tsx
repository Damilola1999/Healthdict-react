import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import Navbar from "./components/Navbar";
import HomePage from "./pages/home/HomePage";
import BookAppointment from "./pages/appointments/BookAppointment";
import Contact from "./pages/contact/Contact";
import ResourcesPage from "./pages/resources/ResourcesPage";
import AuthPage from "./pages/auth/AuthPage";
import PaymentPage from "./pages/payment/PaymentPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import { useAuth } from "./auth/useAuth";

// Every page except home (and the sign-in pages) needs a signed-in user.
function RequireAuth({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  const location = useLocation();
  if (!session) {
    return <Navigate to="/auth" replace state={{ from: location.pathname }} />;
  }
  return <>{children}</>;
}

// The admin dashboard is for admin sessions only; other users go home.
function RequireAdmin({ children }: { children: ReactNode }) {
  const { session } = useAuth();
  if (!session) return <Navigate to="/auth" replace />;
  if (session.role !== "admin") return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/admin/login" element={<Navigate to="/auth" replace />} />
          <Route
            path="/book-appointment"
            element={
              <RequireAuth>
                <BookAppointment />
              </RequireAuth>
            }
          />
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <AdminDashboard />
              </RequireAdmin>
            }
          />
          <Route
            path="/payment"
            element={
              <RequireAuth>
                <PaymentPage />
              </RequireAuth>
            }
          />
          <Route
            path="/contact"
            element={
              <RequireAuth>
                <Contact />
              </RequireAuth>
            }
          />
          <Route
            path="/resources"
            element={
              <RequireAuth>
                <ResourcesPage />
              </RequireAuth>
            }
          />
          <Route path="*" element={<HomePage />} />
        </Routes>
      </main>
    </>
  );
}
