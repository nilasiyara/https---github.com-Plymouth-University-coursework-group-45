import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Rooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/rooms");
        const data = await res.json();

        // Ensure rooms is an array
        if (Array.isArray(data)) setRooms(data);
        else if (Array.isArray(data.rooms)) setRooms(data.rooms);
        else setRooms([]);
      } catch (err) {
        console.error("Failed to fetch rooms", err);
        setRooms([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, []);

  if (loading)
    return (
      <div className="min-h-screen bg-[#f5efe7] flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4">
          <p className="text-center text-gray-700">Loading rooms...</p>
        </div>
        <Footer />
      </div>
    );

  return (
    <div className="min-h-screen bg-[#f5efe7] flex flex-col font-sans text-gray-900">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative min-h-screen flex items-center justify-center">
          <div className="absolute inset-0">
            <img
              src="https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1"
              alt="Luxury Suite"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-black/40" />
          </div>

          <div className="relative z-10 text-center text-white px-4 max-w-4xl mx-auto">
            <p className="text-xs md:text-sm tracking-[0.3em] uppercase mb-4 text-gray-200">
              The Collection
            </p>
            <h1 className="text-5xl md:text-7xl font-serif mb-6 tracking-wide">
              Our Suites
            </h1>
            <p className="text-lg md:text-xl font-light text-gray-100 max-w-2xl mx-auto leading-relaxed">
              Experience the pinnacle of comfort. Each suite is a masterpiece of design, offering a serene retreat from the world.
            </p>
          </div>
        </section>

        {/* Content Section */}
        <section className="py-20 px-4 md:px-8 max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-[#e91e63] text-xs font-bold tracking-[0.2em] uppercase">
              Stay With Us
            </span>
            <h2 className="text-3xl md:text-4xl font-serif mt-3 mb-6 text-gray-900">
              Curated for Comfort
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto leading-7">
              From intimate single rooms to expansive family suites, our accommodations are designed with your relaxation in mind. Enjoy premium amenities, breathtaking views, and personalized service.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
            {rooms.map((room) => (
              <div
                key={room._id}
                className="group bg-white rounded-none overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100"
              >
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={room.images?.[0] || "https://via.placeholder.com/400"}
                    alt={`Room ${room.roomNumber}`}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 text-xs font-bold uppercase tracking-wider text-gray-900">
                    {room.status}
                  </div>
                </div>

                <div className="p-8 flex flex-col items-center text-center">
                  <h3 className="text-2xl font-serif mb-2 text-gray-900">
                    {room.type}
                  </h3>
                  <p className="text-xs text-gray-500 uppercase tracking-widest mb-6">
                    Room {room.roomNumber}
                  </p>

                  <div className="w-10 h-[1px] bg-gray-300 mb-6"></div>

                  <p className="text-lg font-medium text-[#d4af37] mb-6">
                    LKR {room.price.toLocaleString()} <span className="text-sm text-gray-400 font-normal">/ night</span>
                  </p>

                  <button
                    onClick={() =>
                      navigate(`/rooms/${room._id}`, { state: { room } })
                    }
                    className="inline-block px-8 py-3 border border-gray-900 text-gray-900 text-xs font-bold tracking-[0.2em] uppercase hover:bg-gray-900 hover:text-white transition-colors duration-300"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
