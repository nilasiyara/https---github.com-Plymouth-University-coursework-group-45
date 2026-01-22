import { Link } from "react-router-dom";

export default function Landing() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      {/* ===== Background Image ===== */}
      <img
        src="https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1600"
        alt="Elegant hotel suite"
        className="absolute inset-0 w-full h-full object-cover scale-105"
      />

      {/* ===== Gradient Luxury Overlay ===== */}
      <div className="absolute inset-0 bg-gradient-to-br from-black/10 via-black/25 to-black/0 backdrop-blur-[3px]" />

      {/* ===== Content ===== */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center text-white px-6">
        {/* Brand */}
        <h1 className="text-5xl md:text-6xl font-serif font-semibold tracking-wider">
          Villa Grande
        </h1>

        <div className="w-24 h-[2px] bg-amber-400 my-4 rounded-full" />

        <p className="text-xs md:text-sm tracking-[0.3em] text-gray-300 uppercase mb-14">
          Hotel Management System
        </p>

        {/* ===== Portals ===== */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
          {/* Staff Portal */}
          <Link
            to="/login"
            className="group relative w-[300px] h-[170px] rounded-2xl
                       bg-white/10 backdrop-blur-xl
                       border border-white/20
                       shadow-[0_20px_60px_rgba(0,0,0,0.6)]
                       transition-all duration-500
                       hover:scale-105 hover:bg-white/15"
          >
            {/* Glow */}
            <div className="absolute inset-0 rounded-2xl 
                            bg-gradient-to-br from-amber-400/30 to-transparent
                            opacity-0 group-hover:opacity-100 transition" />

            <div className="relative h-full flex flex-col items-center justify-center text-center px-6">
              <h2 className="text-2xl font-semibold tracking-wide">
                Staff Portal
              </h2>
              <p className="mt-2 text-sm text-gray-300 leading-relaxed">
                Check-ins, reservations <br /> & daily operations
              </p>
            </div>
          </Link>

          {/* Admin Panel */}
          <Link
            to="/admin/login"
            className="group relative w-[300px] h-[170px] rounded-2xl
                       bg-white/10 backdrop-blur-xl
                       border border-white/20
                       shadow-[0_20px_60px_rgba(0,0,0,0.6)]
                       transition-all duration-500
                       hover:scale-105 hover:bg-white/15"
          >
            {/* Glow */}
            <div className="absolute inset-0 rounded-2xl 
                            bg-gradient-to-br from-amber-400/30 to-transparent
                            opacity-0 group-hover:opacity-100 transition" />

            <div className="relative h-full flex flex-col items-center justify-center text-center px-6">
              <h2 className="text-2xl font-semibold tracking-wide">
                Admin Panel
              </h2>
              <p className="mt-2 text-sm text-gray-300 leading-relaxed">
                System control, analytics <br /> & settings
              </p>
            </div>
          </Link>
        </div>

        {/* Footer */}
        <p className="mt-20 text-[11px] tracking-widest text-gray-400 uppercase">
          © 2026 Villa Grande Hotels
        </p>
      </div>
    </div>
  );
}
