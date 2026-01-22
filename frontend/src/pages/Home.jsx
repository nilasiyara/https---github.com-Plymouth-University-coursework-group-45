import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Home() {
  return (
    <div className="min-h-screen bg-[#f5efe7] text-gray-900 flex flex-col">
      <Navbar />

      <main className="flex-1">
        <section className="relative min-h-[calc(100vh-70px)] flex items-center justify-center">
          <div className="absolute inset-0">
            <img
              src="https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1600"
              alt="Elegant hotel suite"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/40 to-black/70" />
          </div>

          <div className="relative max-w-5xl mx-auto px-4 md:px-8 py-20 text-center text-white">
            <p className="text-xs md:text-sm tracking-[0.3em] uppercase text-gray-200 mb-4">
              The Curated Stay
            </p>
            <h1 className="text-5xl md:text-7xl font-serif leading-tight mb-6 tracking-wide">
              A Sanctuary of Soft Refinement
            </h1>
            <p className="max-w-2xl mx-auto text-lg md:text-xl font-light text-gray-100 mb-10 leading-relaxed">
              Discover a collection of rooms crafted for calm, detailed living.
              Effortless booking, real-time availability, and thoughtful
              services, all in one place.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/rooms"
                className="inline-block px-8 py-3 bg-white text-gray-900 text-xs font-bold tracking-[0.2em] uppercase hover:bg-gray-100 transition-colors duration-300"
              >
                Explore suites
              </Link>
            </div>
          </div>
        </section>

        <section className="flex flex-col md:flex-row min-h-[600px]">
          {/* Left Panel */}
          <div className="w-full md:w-5/12 bg-white text-gray-900 p-12 lg:p-20 flex flex-col justify-center">
            <h2 className="text-3xl font-serif tracking-wider mb-2">
              MAKE YOURSELF
            </h2>
            <p className="text-black text-sm tracking-[0.25em] font-sans font-bold mb-16 uppercase">
              At Home
            </p>

            <div className="space-y-8 mb-16">
              <div className="flex items-center gap-6">
                <div className="relative w-12 h-12 flex items-center justify-center flex-shrink-0">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-full h-full text-gray-900 fill-current drop-shadow-md"
                  >
                    <path d="M12 2l9 5v10l-9 5l-9-5V7z" />
                  </svg>
                  <span className="absolute text-white font-bold text-sm">
                    16
                  </span>
                </div>
                <span className="text-sm tracking-[0.15em] font-light uppercase">
                  Single Rooms
                </span>
              </div>

              <div className="flex items-center gap-6">
                <div className="relative w-12 h-12 flex items-center justify-center flex-shrink-0">
                  <svg
                    viewBox="0 0 24 24"
                    className="w-full h-full text-gray-900 fill-current drop-shadow-md"
                  >
                    <path d="M12 2l9 5v10l-9 5l-9-5V7z" />
                  </svg>
                  <span className="absolute text-white font-bold text-sm">
                    30
                  </span>
                </div>
                <span className="text-sm tracking-[0.15em] font-light uppercase">
                  Double Rooms
                </span>
              </div>
            </div>

            <p className="text-gray-700 text-sm leading-7 mb-10 max-w-sm font-light">
              We are a small island with big hearts. Wherever you may find
              yourself in Sri Lanka, rest easy knowing that an open door is
              never too far away.
            </p>

            <Link
              to="/faq"
              className="text-[#6b95bb] hover:text-[#8baecf] text-sm font-medium inline-flex items-center gap-2 transition-colors"
            >
              Frequently Asked Questions
              <span className="text-lg leading-none">›</span>
            </Link>
          </div>

          {/* Right Panel - Scenic Image */}
          <div className="w-full md:w-7/12 relative min-h-[400px] overflow-hidden group border-8 border-white">
            <img
              src="https://images.pexels.com/photos/261102/pexels-photo-261102.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
              alt="Luxury Hotel Poolside"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/10" />

            {/* Overlay Text */}
            <div className="absolute bottom-8 right-8 text-right hidden lg:block">
              <p className="text-xs uppercase tracking-widest text-white/90 font-semibold mb-1 drop-shadow-md">
                Discover the island
              </p>
            </div>
          </div>
        </section>

        <section className="py-20 bg-white">
          <div className="text-center mb-12">
            <p className="text-[#e91e63] text-xs font-bold tracking-[0.2em] uppercase mb-2">
              Our Luxury
            </p>
            <h2 className="text-4xl md:text-5xl font-serif text-gray-900 tracking-wide">
              HOTEL SERVICES
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-1 px-1">
            {/* Left Card - Hotels & Resorts */}
            <div className="relative h-[500px] group overflow-hidden">
              <img
                src="https://images.pexels.com/photos/262047/pexels-photo-262047.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
                alt="Luxury Dining"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/10" />

              <div className="absolute inset-0 flex items-center justify-center p-8">
                <div className="bg-white/90 backdrop-blur-sm p-10 md:p-14 text-center max-w-md w-full shadow-lg">
                  <Link
                    to="/rooms"
                    className="inline-block px-8 py-3 border border-gray-900 text-gray-900 text-xs font-bold tracking-[0.2em] uppercase hover:bg-gray-900 hover:text-white transition-colors duration-300"
                  >
                    Explore suites!
                  </Link>
                </div>
              </div>
            </div>

            {/* Right Card - Villas */}
            <div className="relative h-[500px] group overflow-hidden">
              <img
                src="https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
                alt="Luxury Villa Bedroom"
                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/10" />

              <div className="absolute inset-0 flex items-center justify-center p-8">
                <div className="bg-white/90 backdrop-blur-sm p-10 md:p-14 text-center max-w-md w-full shadow-lg">
                  <Link
                    to="/rooms"
                    className="inline-block px-8 py-3 border border-gray-900 text-gray-900 text-xs font-bold tracking-[0.2em] uppercase hover:bg-gray-900 hover:text-white transition-colors duration-300"
                  >
                    Explore suites!
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="min-h-screen flex items-center bg-white py-20">
          <div className="max-w-7xl mx-auto px-4 w-full">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-stretch">
              <div className="lg:col-span-1 flex flex-col justify-center">
                <p className="text-[#e91e63] text-xs font-bold tracking-[0.2em] uppercase mb-2">
                  Special Offers
                </p>
                <h2 className="text-3xl font-serif text-gray-900 tracking-wide mb-4">
                  At Villa Grande
                </h2>
                <p className="text-sm text-gray-600 mb-6 leading-7">
                  Come rain or shine, wherever you are in Sri Lanka, thoughtful
                  hotel offers await you for every season, from the misty hills
                  to the warm southern coast.
                </p>
                <Link
                  to="/rooms"
                  className="inline-block px-8 py-3 border border-gray-900 text-gray-900 text-xs font-bold tracking-[0.2em] uppercase hover:bg-gray-900 hover:text-white transition-colors duration-300 w-fit"
                >
                  Explore Suites
                </Link>
              </div>

              <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="relative h-[500px] group overflow-hidden">
                  <img
                    src="https://images.pexels.com/photos/262047/pexels-photo-262047.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
                    alt="Fine dining by the ocean in Sri Lanka"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/10" />
                  <div className="absolute top-0 left-0 bg-[#e91e63] text-white px-4 py-3 max-w-xs">
                    <h3 className="text-sm font-bold tracking-wide">
                      LUXURY ISLAND RESERVES
                    </h3>
                    <p className="text-[11px] uppercase tracking-[0.2em] mt-1">
                      Book direct offer
                    </p>
                  </div>
                </div>

                <div className="relative h-[500px] group overflow-hidden">
                  <img
                    src="https://images.pexels.com/photos/3355788/pexels-photo-3355788.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
                    alt="Tropical pool escape in Sri Lanka"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/10" />
                  <div className="absolute top-0 left-0 bg-[#e91e63] text-white px-4 py-3 max-w-xs">
                    <h3 className="text-sm font-bold tracking-wide">
                      EARLY BIRD ESCAPES
                    </h3>
                    <p className="text-[11px] uppercase tracking-[0.2em] mt-1">
                      Save up to 15%
                    </p>
                  </div>
                </div>

                <div className="relative h-[500px] group overflow-hidden">
                  <img
                    src="https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
                    alt="Sunlit Sri Lankan suite"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-black/10" />
                  <div className="absolute top-0 left-0 bg-[#e91e63] text-white px-4 py-3 max-w-xs">
                    <h3 className="text-sm font-bold tracking-wide">
                      LAST-MINUTE ROOM RUSH
                    </h3>
                    <p className="text-[11px] uppercase tracking-[0.2em] mt-1">
                      Limited-time island rates
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
