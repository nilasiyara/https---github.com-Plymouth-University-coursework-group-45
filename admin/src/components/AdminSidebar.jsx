import { NavLink, useNavigate } from "react-router-dom";
import { useContext } from "react";
import {
  LayoutDashboard,
  BedDouble,
  Users,
  Briefcase,
  CalendarCheck,
  UserCog,
  MessageSquare,
  Star,
  LogOut,
} from "lucide-react";
import { AdminContext } from "../context/AdminContext";
import logoNew from "../assets/logo_new.png";

const navigation = [
  { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Manage Rooms", path: "/admin/rooms", icon: BedDouble },
  { name: "Manage Staff", path: "/admin/staff", icon: Briefcase },
  { name: "Services", path: "/admin/services", icon: CalendarCheck },
  { name: "Bookings", path: "/admin/bookings", icon: Users },
  { name: "Users", path: "/admin/users", icon: UserCog },
  { name: "FAQ", path: "/admin/faqs", icon: MessageSquare },
  { name: "Reviews", path: "/admin/reviews", icon: Star },
];

export default function AdminSidebar() {
  const { logoutAdmin } = useContext(AdminContext);
  const navigate = useNavigate();

  const logout = () => {
    logoutAdmin();
    navigate("/admin/login");
  };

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
        <span className="text-sm text-gray-200">Villa Grande Admin</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => (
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
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 p-4">
        <button
          onClick={logout}
          className="flex items-center gap-2 text-sm text-red-400 hover:text-red-500"
        >
          <LogOut className="w-4 h-4" />
          Logout
        </button>
      </div>
    </div>
  );
}
