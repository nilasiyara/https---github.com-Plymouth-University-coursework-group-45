import { useState, useEffect } from "react";
import { X } from "lucide-react"; // Optional icon, or use text "X"

export default function RoomFormModal({ isOpen, onClose, onSuccess, roomToEdit }) {
  const [roomNumber, setRoomNumber] = useState("");
  const [type, setType] = useState("Single");
  const [price, setPrice] = useState("");
  const [status, setStatus] = useState("Available");
  const [description, setDescription] = useState("");
  const [images, setImages] = useState([]); // Stores new File objects
  const [preview, setPreview] = useState([]); // Stores URLs for preview
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Populate form if editing
  useEffect(() => {
    if (roomToEdit) {
      setRoomNumber(roomToEdit.roomNumber || "");
      setType(roomToEdit.type || "Single");
      setPrice(roomToEdit.price || "");
      setStatus(roomToEdit.status || "Available");
      setDescription(roomToEdit.description || "");
      // Assuming roomToEdit.images is an array of image URLs from backend
      setPreview(roomToEdit.images || []);
      setImages([]); // Reset new files
    } else {
      resetForm();
    }
  }, [roomToEdit, isOpen]);

  const resetForm = () => {
    setRoomNumber("");
    setType("Single");
    setPrice("");
    setStatus("Available");
    setDescription("");
    setImages([]);
    setPreview([]);
    setError("");
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    // Logic: Combine existing previews with new file previews for display count
    if (preview.length + files.length > 5) {
      setError("Maximum 5 images allowed");
      return;
    }

    const newImages = [...images, ...files];
    setImages(newImages);

    // Create local preview URLs for new files and append to existing previews
    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setPreview((prev) => [...prev, ...newPreviews]);
    setError("");
  };

  const removeImage = (index) => {
    // Note: detailed logic to remove from 'images' vs 'preview' can be complex in mixed mode.
    // For simplicity here, we update the preview list.
    // In a real app, you'd track which server-image IDs to delete vs which local files to remove.
    setPreview((prev) => prev.filter((_, i) => i !== index));
    
    // If we are removing a newly added file (which is at the end of the array usually)
    // You might need more robust logic here if mixing old/new images strictly.
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      if (!token) throw new Error("Unauthorized");

      const formData = new FormData();
      formData.append("roomNumber", roomNumber);
      formData.append("type", type);
      formData.append("price", price);
      formData.append("status", status);
      formData.append("description", description);

      // Append new images
      images.forEach((img) => {
        formData.append("images", img);
      });

      // Determine URL and Method based on Create vs Edit
      const url = roomToEdit
        ? `http://localhost:5000/api/rooms/${roomToEdit._id}`
        : "http://localhost:5000/api/rooms";
      
      const method = roomToEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method: method,
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Operation failed");

      onSuccess(roomToEdit ? "Room updated successfully!" : "Room created successfully!");
      onClose();
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
    <div className="bg-[#FAF8F4] rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.25)] w-full max-w-3xl max-h-[90vh] overflow-y-auto">

      {/* Header */}
      <div className="flex justify-between items-center px-8 py-6 border-b border-black/5">
        <div>
          <h2 className="text-2xl font-semibold text-[#2B2B2B]">
            {roomToEdit ? "Edit Room" : "Add New Room"}
          </h2>
          <p className="text-sm text-gray-500">
            Manage room details and availability
          </p>
        </div>
        <button
          onClick={onClose}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-black/5 transition"
        >
          ✕
        </button>
      </div>

      {/* Body */}
      <form onSubmit={handleSubmit} className="px-8 py-6 space-y-6">

        {error && (
          <div className="bg-red-100 text-red-700 text-sm px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Room + Price */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <LuxuryInput
            label="Room Number"
            value={roomNumber}
            onChange={setRoomNumber}
          />
          <LuxuryInput
            label="Price (LKR)"
            type="number"
            value={price}
            onChange={setPrice}
          />
        </div>

        {/* Type + Status */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <LuxurySelect
            label="Room Type"
            value={type}
            onChange={setType}
            options={["Single", "Double", "Suite"]}
          />
          <LuxurySelect
            label="Status"
            value={status}
            onChange={setStatus}
            options={["Available", "Booked", "Maintenance"]}
          />
        </div>

        {/* Description */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">
            Description
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2A26C]"
          />
        </div>

        {/* Images */}
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Room Images (Max 5)
          </label>

          <label className="flex items-center justify-center border-2 border-dashed border-black/15 rounded-xl p-6 cursor-pointer hover:bg-black/5 transition">
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />
            <span className="text-sm text-gray-500">
              Click to upload images
            </span>
          </label>

          <div className="grid grid-cols-5 gap-3 mt-4">
            {preview.map((img, index) => (
              <div key={index} className="relative group aspect-square">
                <img
                  src={img}
                  alt="preview"
                  className="w-full h-full object-cover rounded-xl"
                />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-2 right-2 bg-black/70 text-white w-6 h-6 rounded-full text-xs opacity-0 group-hover:opacity-100 transition"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 pt-6 border-t border-black/5">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-xl text-gray-700 hover:bg-black/5 transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-7 py-2 rounded-xl bg-[#2B2B2B] text-white hover:bg-black transition disabled:opacity-50"
          >
            {loading ? "Saving..." : roomToEdit ? "Update Room" : "Create Room"}
          </button>
        </div>
      </form>
    </div>
  </div>
);

}
function LuxuryInput({ label, value, onChange, type = "text" }) {
  return (
    <div>
      <label className="text-sm font-medium text-gray-700 mb-1 block">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2A26C]"
        required
      />
    </div>
  );
}

function LuxurySelect({ label, value, onChange, options }) {
  return (
    <div>
      <label className="text-sm font-medium text-gray-700 mb-1 block">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#C2A26C]"
      >
        {options.map((opt) => (
          <option key={opt}>{opt}</option>
        ))}
      </select>
    </div>
  );
}
