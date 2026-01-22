import { useState, useEffect, useContext } from "react";
import { UserContext } from "../context/UserContext";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function Bookings() {
  const { user } = useContext(UserContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) {
      fetchBookings();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/bookings/mybookings", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to fetch bookings");

      setBookings(data.bookings);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (bookingId) => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/bookings/${bookingId}/cancel`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to cancel booking");

      // Refresh list
      fetchBookings();
    } catch (err) {
      alert(err.message);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#f5efe7] flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="text-center">
            <h2 className="text-2xl font-semibold mb-2">Access Denied</h2>
            <p className="text-gray-600 mb-4">Please log in to view your bookings.</p>
            <Link to="/login" className="px-6 py-2 bg-amber-800 text-white rounded-full">Login</Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5efe7] text-gray-900 flex flex-col">
      <Navbar />

      <div className="flex-1 max-w-5xl mx-auto px-4 py-10 w-full">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-semibold">My Bookings</h1>
        </div>

        {loading ? (
          <p>Loading bookings...</p>
        ) : error ? (
          <p className="text-red-600">{error}</p>
        ) : bookings.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-3xl border border-[#e8dccd] shadow-sm">
            <p className="text-lg text-gray-600 mb-4">You have no bookings yet.</p>
            <Link to="/rooms" className="px-6 py-2 bg-amber-800 text-white rounded-full hover:bg-amber-900 transition">
              Explore Rooms
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => (
              <div
                key={booking._id}
                className="bg-white p-6 rounded-2xl shadow-sm border border-[#e8dccd] flex flex-col md:flex-row gap-6"
              >
                {/* Room Image */}
                <div className="w-full md:w-48 h-32 bg-gray-200 rounded-xl overflow-hidden shrink-0">
                  {booking.room?.images?.[0] ? (
                    <img src={booking.room.images[0]} alt="Room" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1">
                  <div className="flex justify-between items-start mb-2">
                    <h2 className="text-xl font-bold">
                      {booking.room ? `Room ${booking.room.roomNumber} - ${booking.room.type}` : "Room Info Unavailable"}
                    </h2>
                    <span
                      className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full ${booking.status === "Cancelled"
                        ? "bg-red-100 text-red-700"
                        : booking.status === "Completed"
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-800"
                        }`}
                    >
                      {booking.status}
                    </span>
                  </div>

                  <p className="text-sm text-gray-500 mb-4">
                    Booking ID: <span className="font-mono">{booking._id}</span>
                  </p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm mb-4">
                    <div>
                      <p className="text-gray-500 text-xs uppercase tracking-wide">Check-In</p>
                      <p className="font-semibold">{new Date(booking.checkIn).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs uppercase tracking-wide">Check-Out</p>
                      <p className="font-semibold">{new Date(booking.checkOut).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs uppercase tracking-wide">Total Price</p>
                      <p className="font-semibold">LKR {booking.totalPrice?.toLocaleString()}</p>
                    </div>
                  </div>

                  {booking.services && booking.services.length > 0 && (
                    <div className="mb-4">
                      <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Services</p>
                      <div className="flex flex-wrap gap-2">
                        {booking.services.map((s, idx) => (
                          <span key={idx} className="bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs">
                            {s.service?.name} (x{s.quantity})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  {booking.status !== "Cancelled" && booking.status !== "Completed" && (
                    <div className="flex justify-end mt-2">
                      <button
                        onClick={() => handleCancel(booking._id)}
                        className="text-red-600 hover:text-red-800 text-sm font-medium underline"
                      >
                        Cancel Booking
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
