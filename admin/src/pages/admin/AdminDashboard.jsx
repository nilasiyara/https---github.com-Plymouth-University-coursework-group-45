import { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AdminContext } from "../../context/AdminContext.jsx";
import { StaffContext } from "../../context/StaffContext.jsx";
import {
  CalendarCheck,
  BedDouble,
  Users,
  ConciergeBell,
  LogOut,
  CheckCircle,
  XCircle,
} from "lucide-react";

import { fetchBookings } from "../../api/bookingApi";
import { fetchUsers } from "../../api/userApi";
import { fetchServices } from "../../api/serviceApi";

export default function AdminDashboard() {
  const { admin, logoutAdmin } = useContext(AdminContext);
  const { staff, logoutStaff } = useContext(StaffContext);
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    bookings: 0,
    activeBookings: 0,
    completedBookings: 0,
    rooms: 0,
    availableRooms: 0,
    bookedRooms: 0,
    services: 0,
    users: 0,
  });

  const [loading, setLoading] = useState(true);

  const handleLogout = () => {
    if (admin?.role === "admin") {
      logoutAdmin();
      navigate("/admin/login");
    } else if (staff) {
      logoutStaff();
      navigate("/login");
    } else {
      navigate("/");
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [bookingRes, userRes, serviceRes, roomRes] =
        await Promise.all([
          fetchBookings(),
          fetchUsers(),
          fetchServices(),
          fetch("http://localhost:5000/api/rooms").then((r) => r.json()),
        ]);

      const bookings = bookingRes.data.bookings || [];
      const users = userRes.data.users || userRes.data;
      const services = serviceRes.data.services || serviceRes.data;
      const rooms = Array.isArray(roomRes)
        ? roomRes
        : roomRes.rooms || [];

      const availableRooms = rooms.filter(
        (r) => r.status === "Available"
      ).length;

      const bookedRooms = rooms.filter(
        (r) => r.status === "Booked"
      ).length;

      setStats({
        bookings: bookings.length,
        activeBookings: bookings.filter(
          (b) => b.status === "Confirmed"
        ).length,
        completedBookings: bookings.filter(
          (b) => b.status === "Completed"
        ).length,
        rooms: rooms.length,
        availableRooms,
        bookedRooms,
        services: services.length,
        users: users.length,
      });

      setLoading(false);
    } catch (err) {
      console.error(err);
      alert("Failed to load dashboard data");
    }
  };

  if (loading) {
    return <p className="p-6">Loading dashboard...</p>;
  }
  console.log(admin);
  return (
    <div className="p-6 space-y-8">
      {/* ================= HEADER ================= */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">
            {admin?.role === "admin" ? "Admin Dashboard" : "Staff Dashboard"}
          </h1>

          <p className="text-gray-600 mt-1">
            Welcome back, {admin?.name}
          </p>
        </div>

        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2
                     bg-[#2B2B2B] hover:bg-black text-white rounded-lg transition"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>

      {/* ================= MAIN STATS ================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
        <StatCard
          title="Total Bookings"
          value={stats.bookings}
          icon={<CalendarCheck />}
          accent="red"
        />
        <StatCard
          title="Active Bookings"
          value={stats.activeBookings}
          icon={<CalendarCheck />}
          accent="yellow"
        />
        <StatCard
          title="Rooms"
          value={stats.rooms}
          icon={<BedDouble />}
          accent="red"
        />
        <StatCard
          title="Users"
          value={stats.users}
          icon={<Users />}
          accent="red"
        />
      </div>

      {/* ================= ROOMS OVERVIEW ================= */}
      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="text-lg font-semibold mb-4">
          Rooms Overview
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <RoomMiniCard
            title="Total Rooms"
            value={stats.rooms}
            icon={<BedDouble size={20} />}
            color="gray"
          />

          <RoomMiniCard
            title="Available"
            value={stats.availableRooms}
            icon={<CheckCircle size={20} />}
            color="green"
          />

          <RoomMiniCard
            title="Booked"
            value={stats.bookedRooms}
            icon={<XCircle size={20} />}
            color="red"
          />
        </div>
      </div>

      {/* ================= SECONDARY STATS ================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatWide
          title="Completed Bookings"
          value={stats.completedBookings}
          color="green"
        />
        <StatWide
          title="Services Offered"
          value={stats.services}
          color="blue"
        />
      </div>
    </div>
  );
}

/* ================= COMPONENTS ================= */

const StatCard = ({ title, value, icon, accent }) => (
  <div
    className={`bg-white rounded-xl shadow p-6
      border-l-4 ${accent === "yellow"
        ? "border-yellow-400"
        : "border-red-600"
      }`}
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <h2 className="text-3xl font-bold mt-1">{value}</h2>
      </div>
      <div className="text-gray-400">{icon}</div>
    </div>
  </div>
);

const StatWide = ({ title, value, color }) => (
  <div
    className={`bg-white rounded-xl shadow p-6
      border-l-4 ${color === "green"
        ? "border-green-500"
        : "border-blue-500"
      }`}
  >
    <p className="text-sm text-gray-500">{title}</p>
    <h2 className="text-3xl font-bold mt-1">{value}</h2>
  </div>
);

const RoomMiniCard = ({ title, value, icon, color }) => {
  const colorMap = {
    gray: "bg-gray-100 text-gray-700",
    green: "bg-green-100 text-green-700",
    red: "bg-red-100 text-red-700",
  };

  return (
    <div className="flex items-center gap-4 p-4 rounded-lg bg-gray-50">
      <div className={`p-3 rounded-lg ${colorMap[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500">{title}</p>
        <p className="text-2xl font-bold">{value}</p>
      </div>
    </div>
  );
};
