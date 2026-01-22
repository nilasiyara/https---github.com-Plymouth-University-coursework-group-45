import { useState, useEffect } from "react";
import RoomFormModal from "../components/RoomFormModal.jsx";
import { PencilLine, Trash2 } from "lucide-react";

export default function ManageRooms() {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentRoom, setCurrentRoom] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch Rooms on Load
  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const res = await fetch("http://localhost:5000/api/rooms");
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || "Failed to fetch rooms");

      // Assuming api returns array directly or inside data.rooms
      setRooms(Array.isArray(data) ? data : data.rooms || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Delete Room Handler
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this room?")) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/rooms/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to delete room");

      // Remove from UI immediately
      setRooms(rooms.filter((room) => room._id !== id));
      showSuccess("Room deleted successfully");
    } catch (err) {
      alert(err.message);
    }
  };

  // Modal Handlers
  const handleAddRoom = () => {
    setCurrentRoom(null); // Reset for create mode
    setIsModalOpen(true);
  };

  const handleEditRoom = (room) => {
    setCurrentRoom(room); // Set data for edit mode
    setIsModalOpen(true);
  };

  const handleModalSuccess = (msg) => {
    fetchRooms(); // Refresh table data
    showSuccess(msg);
  };

  const showSuccess = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(""), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 bg-[#FAF8F4] min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-semibold text-[#2B2B2B]">
            Room Inventory
          </h1>
          <p className="text-gray-500 mt-1">
            Manage hotel rooms, pricing & availability
          </p>
        </div>

        <button
          onClick={handleAddRoom}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#2B2B2B] text-white hover:bg-black transition shadow"
        >
          + Add Room
        </button>
      </div>

      {/* Notifications */}
      {successMessage && (
        <div className="mb-6 bg-green-50 border border-green-200 text-green-700 px-5 py-3 rounded-xl text-sm">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-5 py-3 rounded-xl text-sm">
          {error}
        </div>
      )}

      {/* Table Card */}
      <div className="bg-white rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.08)] overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-500">Loading rooms...</div>
        ) : rooms.length === 0 ? (
          <div className="p-12 text-center text-gray-500">No rooms found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              {/* Table Head */}
              <thead className="bg-[#F6F4EF] text-xs uppercase tracking-wide text-gray-600">
                <tr>
                  <th className="px-6 py-4">Room</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody className="divide-y divide-gray-100">
                {rooms.map((room) => (
                  <tr key={room._id} className="hover:bg-[#FAF8F4] transition">
                    {/* Room Info */}
                    <td className="px-6 py-4 flex items-center gap-4">
                      <img
                        src={
                          room.images?.[0] || "https://via.placeholder.com/80"
                        }
                        alt="Room"
                        className="w-14 h-14 rounded-xl object-cover"
                      />
                      <div>
                        <p className="font-medium text-[#2B2B2B]">
                          Room {room.roomNumber}
                        </p>
                        <p className="text-xs text-gray-500">
                          ID: {room._id.slice(-6)}
                        </p>
                      </div>
                    </td>

                    {/* Type */}
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 text-xs rounded-full bg-black/5 text-gray-700">
                        {room.type}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="px-6 py-4 font-semibold text-gray-800">
                      LKR {room.price}
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 text-xs rounded-full font-medium
                        ${
                          room.status === "Available"
                            ? "bg-green-100 text-green-700"
                            : room.status === "Booked"
                            ? "bg-red-100 text-red-700"
                            : "bg-yellow-100 text-yellow-700"
                        }
                      `}
                      >
                        {room.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex gap-2">
                        {/* Edit */}
                        <button
                          onClick={() => handleEditRoom(room)}
                          title="Edit Room"
                          className="flex items-center justify-center w-9 h-9 rounded-lg 
                 bg-black/5 text-gray-700 
                 hover:bg-black/10 hover:text-black 
                 transition"
                        >
                          <PencilLine size={18} />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => handleDelete(room._id)}
                          title="Delete Room"
                          className="flex items-center justify-center w-9 h-9 rounded-lg 
                 bg-red-50 text-red-600 
                 hover:bg-red-100 hover:text-red-700 
                 transition"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      <RoomFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleModalSuccess}
        roomToEdit={currentRoom}
      />
    </div>
  );
}
