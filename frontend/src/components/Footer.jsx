import { Link } from "react-router-dom";
import logoNew from "../assets/logo_new.png";

export default function Footer() {
  return (
    <footer className="bg-[#262220] text-[#f7f2eb] py-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-8 w-8 rounded-full overflow-hidden bg-amber-800 flex items-center justify-center">
                <img
                  src={logoNew}
                  alt="Villa Grande logo"
                  className="h-8 w-8 object-cover"
                />
              </div>
              <span className="text-lg font-semibold tracking-wide">
                Villa Grande
              </span>
            </div>
            <p className="text-sm text-[#d1c6ba] max-w-sm">
              A collection of curated rooms crafted for calm, detailed living.
              Experience the art of hospitality with our seamless booking system.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-amber-300 mb-4">
              Explore
            </h4>
            <ul className="space-y-2 text-sm text-[#d1c6ba]">
              <li>
                <a href="/#suites" className="hover:text-white transition">
                  Suites
                </a>
              </li>
              <li>
                <a href="/#experience" className="hover:text-white transition">
                  Experience
                </a>
              </li>
              <li>
                <Link to="/story" className="hover:text-white transition">
                  Story
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-amber-300 mb-4">
              Account
            </h4>
            <ul className="space-y-2 text-sm text-[#d1c6ba]">
              <li>
                <Link to="/login" className="hover:text-white transition">
                  Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition">
                  Register
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#d1c6ba]">
          <p>© 2026 Hotel Reservation Suite. All rights reserved.</p>
          <div className="flex gap-6">
            <span className="hover:text-white cursor-pointer transition">
              Privacy Policy
            </span>
            <span className="hover:text-white cursor-pointer transition">
              Terms of Service
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
