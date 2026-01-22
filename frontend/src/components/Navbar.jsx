import { useContext } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { UserContext } from "../context/UserContext";
import logoNew from "../assets/logo_new.png";

export default function Navbar() {
  const { user, logout } = useContext(UserContext);
  const navigate = useNavigate();
  const location = useLocation();

  const isHome = location.pathname === "/";
  const isSuites = location.pathname.startsWith("/rooms");
  const isStory = location.pathname === "/story";
  const isFaq = location.pathname === "/faq";
  const isBookings = location.pathname === "/bookings";

  const navLinkClasses = (active) =>
    `pb-1 border-b-2 text-[11px] tracking-[0.25em] uppercase transition-colors duration-200 ${active
      ? "border-amber-800 text-amber-800"
      : "border-transparent text-gray-700 hover:border-amber-800 hover:text-amber-800"
    }`;

  const handleFaqClick = () => {
    if (!user) {
      alert("Login required for FAQ");
      navigate("/login");
    } else {
      navigate("/faq");
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-neutral-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between py-4 px-4 md:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="h-9 w-9 rounded-full overflow-hidden bg-amber-800 flex items-center justify-center">
            <img
              src={logoNew}
              alt="Villa Grande logo"
              className="h-9 w-9 object-cover"
            />
          </div>
          <div>
            <p className="text-[10px] tracking-[0.35em] uppercase text-gray-500">
              Luxury
            </p>
            <p className="text-lg md:text-xl font-semibold tracking-wide text-gray-900">
              Villa Grande
            </p>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          <Link
            to="/"
            className={navLinkClasses(isHome)}
          >
            Home
          </Link>
          <Link to="/rooms" className={navLinkClasses(isSuites)}>
            Suites
          </Link>
          <Link to="/story" className={navLinkClasses(isStory)}>
            Story
          </Link>
          <button
            type="button"
            onClick={handleFaqClick}
            className={navLinkClasses(isFaq)}
          >
            FAQ
          </button>
          {user && (
            <Link to="/bookings" className={navLinkClasses(isBookings)}>
              Bookings
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                to="/user"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-800 text-white text-sm font-medium hover:bg-amber-900 transition"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-700 text-xs font-semibold uppercase">
                  {(user.name || user.email || "U").charAt(0)}
                </span>
                <span className="max-w-[140px] truncate">
                  {user.name || user.email}
                </span>
              </Link>
              <button
                onClick={logout}
                className="text-sm font-medium text-gray-700 hover:text-red-700 transition"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-gray-700 hover:text-amber-800"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="text-sm font-semibold px-4 py-2 rounded-full bg-amber-800 text-white hover:bg-amber-900 transition"
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
