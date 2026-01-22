import { Navigate, Outlet } from "react-router-dom";
import { useContext } from "react";
import { StaffContext } from "../context/StaffContext";

export default function StaffProtectedRoute() {
  const { staff, loading } = useContext(StaffContext);
  const token = localStorage.getItem("token");

  if (loading) {
    return <div className="h-screen w-full flex items-center justify-center bg-gray-100">Loading...</div>;
  }

  if (
    !staff ||
    !token ||
    staff.role === "admin" ||
    staff.role === "guest"
  ) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
