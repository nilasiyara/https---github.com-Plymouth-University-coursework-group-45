import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

// --- Layouts ---
import AdminLayout from "./layouts/AdminLayout";
import StaffLayout from "./layouts/StaffLayout";

// --- Auth Pages ---
import AdminLogin from "./pages/auth/AdminLogin";
import StaffLogin from "./pages/auth/StaffLogin"; // You need to create this similar to AdminLogin

// --- Protected Route Wrappers ---
import AdminProtectedRoute from "./routes/AdminProtectedRoute";
import StaffProtectedRoute from "./routes/StaffProtectedRoute";

// --- Admin Pages ---
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManageRooms from "./pages/ManageRooms";
import ManageStaff from "./pages/ManageStaff";
import ManageServices from "./pages/ManageServices";
import ManageBookings from "./pages/ManageBookings";
import ManageUsers from "./pages/ManageUsers";

// --- Staff Pages ---
import StaffDashboard from "./pages/staff/StaffDashboard";
import Landing from "./pages/Landing";
import ManagerRoute from "./routes/ManagerRoute";
import ManageFaqs from "./pages/ManageFaqs";
import ManageReviews from "./pages/ManageReviews";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* ==============================
            PUBLIC & AUTH ROUTES
        ============================== */}
        {/* Redirect root to login (or a landing page) */}
        <Route path="/" element={<Landing />} />

        {/* Staff/General Login */}
        <Route path="/login" element={<StaffLogin />} />

        {/* Admin Login */}
        <Route path="/admin/login" element={<AdminLogin />} />


        {/* ==============================
            PROTECTED ADMIN ROUTES
        ============================== */}
        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin" element={<AdminLayout />}>
            {/* Redirect /admin to /admin/dashboard */}
            <Route index element={<Navigate to="dashboard" replace />} />

            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="rooms" element={<ManageRooms />} />
            <Route path="staff" element={<ManageStaff />} />
            <Route path="services" element={<ManageServices />} />
            <Route path="bookings" element={<ManageBookings />} />
            <Route path="users" element={<ManageUsers />} />
            <Route path="faqs" element={<ManageFaqs />} />
            <Route path="reviews" element={<ManageReviews />} />
          </Route>
        </Route>


        {/* ==============================
            PROTECTED STAFF ROUTES
        ============================== */}
        <Route element={<StaffProtectedRoute />}>
          <Route path="/staff" element={<StaffLayout />}>

            {/* COMMON ROUTES (Manager & Receptionist) */}
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="rooms" element={<ManageRooms />} />
            <Route path="bookings" element={<ManageBookings />} />


            {/* MANAGER ONLY ROUTES (Nested Protection) */}
            <Route element={<ManagerRoute />}>

              <Route path="staff" element={<ManageStaff />} />
              <Route path="services" element={<ManageServices />} />

              <Route path="users" element={<ManageUsers />} />
            </Route>

          </Route>
        </Route>


        {/* ==============================
            CATCH ALL (404)
        ============================== */}
        <Route path="*" element={<div className="p-10 text-center">404 - Page Not Found</div>} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;