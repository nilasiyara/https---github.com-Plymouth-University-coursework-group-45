import { useEffect, useState } from "react";
import {
  fetchBookings,
  cancelBooking,
  completeBooking,
  updateBooking,
} from "../api/bookingApi";

import BookingModal from "../components/BookingModal";

const ManageBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooking, setSelectedBooking] = useState(null);

  const loadBookings = async () => {
    try {
      const { data } = await fetchBookings();
      setBookings(data.bookings);
      setLoading(false);
    } catch {
      alert("Failed to load bookings");
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      await cancelBooking(id);
      loadBookings();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to cancel booking");
    }
  };

  const handleComplete = async (id) => {
    try {
      await completeBooking(id);
      loadBookings();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to complete booking");
    }
  };

  const handleUpdate = async (id, data) => {
    try {
      await updateBooking(id, data);
      setSelectedBooking(null);
      loadBookings();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to update booking");
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Manage Bookings</h1>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="overflow-x-auto bg-white rounded-xl shadow">
          <table className="w-full text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3">Customer</th>
                <th className="p-3">Room</th>
                <th className="p-3">Dates</th>
                <th className="p-3">Total</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-center">Actions</th>
              </tr>
            </thead>

            <tbody>
              {bookings.map((b) => (
                <tr key={b._id} className="border-t">
                  <td className="p-3">
                    {b.user?.name || "Unknown"}
                    <br />
                    <span className="text-xs text-gray-500">
                      {b.user?.email || "No Email"}
                    </span>
                  </td>

                  <td className="p-3">
                    Room {b.room?.roomNumber || "N/A"} ({b.room?.type || "Unknown"})
                  </td>

                  <td className="p-3">
                    {b.checkIn.slice(0, 10)} → {b.checkOut.slice(0, 10)}
                  </td>

                  <td className="p-3">Rs. {b.totalPrice}</td>

                  <td className="p-3">
                    <span
                      className={`px-2 py-1 rounded text-xs ${b.status === "Completed"
                        ? "bg-green-100 text-green-700"
                        : b.status === "Cancelled"
                          ? "bg-red-100 text-red-700"
                          : "bg-yellow-100 text-yellow-700"
                        }`}
                    >
                      {b.status}
                    </span>
                  </td>

                  <td className="p-3 text-center space-x-3">
                    <button
                      onClick={() => setSelectedBooking(b)}
                      className="text-blue-600 hover:underline"
                    >
                      Edit
                    </button>

                    {b.status === "Confirmed" && (
                      <>
                        <button
                          onClick={() => handleComplete(b._id)}
                          className="text-green-600 hover:underline"
                        >
                          Complete
                        </button>

                        <button
                          onClick={() => handleCancel(b._id)}
                          className="text-red-600 hover:underline"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}

              {bookings.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-4 text-center text-gray-500">
                    No bookings found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Modal */}
      {selectedBooking && (
        <BookingModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onSave={handleUpdate}
        />
      )}
    </div>
  );
};

export default ManageBookings;
