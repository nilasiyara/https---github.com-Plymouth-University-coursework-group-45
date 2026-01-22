import { NavLink, useNavigate } from "react-router-dom";
import { useContext } from "react";
import {
  LayoutDashboard,
  BedDouble,
  Users,
  Briefcase,
  CalendarCheck,
  UserCog,
  LogOut,
} from "lucide-react";
import { StaffContext } from "../../context/StaffContext";
import logoNew from "../../assets/logo_new.png";

const navigation = [
  {
    name: "Dashboard",
    path: "/staff/dashboard",
    icon: LayoutDashboard,
    allowedRoles: ["manager", "receptionist", "staff"]
  },
  {
    name: "Manage Rooms",
    path: "/staff/rooms",
    icon: BedDouble,
    allowedRoles: ["manager", "receptionist"]
  },
  {
    name: "Bookings",
    path: "/staff/bookings",
    icon: Users,
    allowedRoles: ["manager", "receptionist"]
  },
  // --- Manager Only Routes ---
  {
    name: "Manage Staff",
    path: "/staff/staff",
    icon: Briefcase,
    allowedRoles: ["manager"]
  },
  {
    name: "Services",
    path: "/staff/services",
    icon: CalendarCheck,
    allowedRoles: ["manager"]
  },
  {
    name: "Users",
    path: "/staff/users",
    icon: UserCog,
    allowedRoles: ["manager"]
  },
];

export default function StaffSidebar() {
  // 1. Destructure 'loading' from context
  const { staff, logoutStaff, loading } = useContext(StaffContext);
  const navigate = useNavigate();

  const logout = () => {
    logoutStaff();
    navigate("/login");
  };

  // 2. Add this loading check block
  // If we are still checking LocalStorage, don't render the empty sidebar yet.
  if (loading) {
    return (
      <div className="h-screen w-64 bg-[#3E3A36] text-white flex items-center justify-center">
        <span className="text-sm text-gray-400">Loading...</span>
      </div>
    );
  }

  // Debug log (now only runs when loaded)
  console.log("Staff Data in Sidebar:", staff);

  const userRole = (staff?.department || staff?.role || "guest").toLowerCase();

  return (
    <div className="h-screen w-64 bg-[#3E3A36] text-white flex flex-col">
      <div className="h-16 flex items-center justify-center gap-3 font-semibold tracking-wide border-b border-white/10">
        <div className="h-8 w-8 rounded-full overflow-hidden bg-white flex items-center justify-center">
          <img
            src={logoNew}
            alt="Villa Grande logo"
            className="h-8 w-8 object-cover"
          />
        </div>
        <span className="text-sm text-gray-200">Villa Grande Staff</span>
      </div>

      <div className="px-4 py-4 border-b border-white/5 bg-[#36322F]">
        <p className="text-xs font-bold text-[#A76A4A] uppercase tracking-wider mb-1">
          {userRole}
        </p>
        <p className="text-sm font-medium text-gray-200 truncate">
          {staff?.name || "Staff Member"}
        </p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          if (!item.allowedRoles.includes(userRole)) return null;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2 rounded-lg text-sm transition
                ${isActive
                  ? "bg-[#A76A4A] text-white"
                  : "text-gray-300 hover:bg-[#4A4540]"
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <button onClick={logout} className="flex items-center gap-2 text-sm text-red-400 hover:text-red-500 transition-colors">
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </div>
  );
}
