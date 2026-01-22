import { Navigate, Outlet } from "react-router-dom";
import { useContext } from "react";
import { StaffContext } from "../context/StaffContext";

export default function ManagerRoute() {
  const { staff, loading } = useContext(StaffContext);

  if (loading) return null;

  // IMPORTANT: normalize role
  const role = (staff?.department || staff?.role || "").toLowerCase();

  if (role !== "manager") {
    return <Navigate to="/staff/dashboard" replace />;
  }

  return <Outlet />;
}
