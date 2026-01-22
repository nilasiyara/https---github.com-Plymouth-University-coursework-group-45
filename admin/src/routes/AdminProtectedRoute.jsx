import { Navigate, Outlet } from "react-router-dom";
import { useContext } from "react";
import { AdminContext } from "../context/AdminContext";

export default function AdminProtectedRoute() {
  const { admin, loading } = useContext(AdminContext);
  const token = localStorage.getItem("token");

  if (loading) {
    return <div className="h-screen w-full flex items-center justify-center bg-gray-100">Loading...</div>;
  }

  if (!admin || !token || admin.role !== "admin") {
    return <Navigate to="/admin/login" replace />;
  }

  return <Outlet />;
}
