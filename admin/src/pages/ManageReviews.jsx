import { useEffect, useState } from "react";

export default function ManageReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [saving, setSaving] = useState(false);

  const loadReviews = async () => {
    try {
      setLoading(true);
      setError("");
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/reviews", {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to load reviews");
      }
      setReviews(data.reviews || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleSelect = (review) => {
    setSelected(review);
    setEditRating(review.rating);
    setEditComment(review.comment || "");
  };

  const handleUpdate = async () => {
    if (!selected) return;
    try {
      setSaving(true);
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/reviews/${selected._id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          rating: editRating,
          comment: editComment
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update review");
      }
      setReviews((prev) => prev.map((r) => (r._id === data.review._id ? data.review : r)));
      setSelected(data.review);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this review?")) return;
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/reviews/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete review");
      }
      setReviews((prev) => prev.filter((r) => r._id !== id));
      if (selected && selected._id === id) {
        setSelected(null);
        setEditComment("");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reviews</h1>
          <p className="text-gray-600 text-sm">
            View, edit, and manage guest reviews for each room.
          </p>
        </div>
        <button
          type="button"
          onClick={loadReviews}
          disabled={loading}
          className="px-3 py-1.5 rounded text-sm border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-4 text-sm text-red-600">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow border border-gray-200 p-4">
          {loading ? (
            <p className="text-sm text-gray-600">Loading reviews...</p>
          ) : reviews.length === 0 ? (
            <p className="text-sm text-gray-600">No reviews have been submitted yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b border-gray-100">
                    <th className="py-2 pr-3">Room</th>
                    <th className="py-2 pr-3">User</th>
                    <th className="py-2 pr-3">Rating</th>
                    <th className="py-2 pr-3">Comment</th>
                    <th className="py-2 pr-3 w-16">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reviews.map((review) => (
                    <tr
                      key={review._id}
                      onClick={() => handleSelect(review)}
                      className={`cursor-pointer border-b border-gray-50 hover:bg-gray-50 ${selected && selected._id === review._id ? "bg-gray-50" : ""
                        }`}
                    >
                      <td className="py-2 pr-3">
                        {review.room
                          ? `Room ${review.room.roomNumber} (${review.room.type})`
                          : "Unknown"}
                      </td>
                      <td className="py-2 pr-3">
                        {review.user
                          ? review.user.name || review.user.email
                          : "Unknown"}
                      </td>
                      <td className="py-2 pr-3">{review.rating}</td>
                      <td className="py-2 pr-3 max-w-xs truncate">
                        {review.comment || "-"}
                      </td>
                      <td className="py-2 pr-3 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(review._id);
                          }}
                          className="text-xs text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="bg-white rounded-lg shadow border border-gray-200 p-4">
          {selected ? (
            <>
              <h2 className="text-lg font-semibold mb-3">Edit Review</h2>
              <p className="text-sm text-gray-600 mb-2">
                Room:{" "}
                {selected.room
                  ? `Room ${selected.room.roomNumber} (${selected.room.type})`
                  : "Unknown"}
              </p>
              <p className="text-sm text-gray-600 mb-4">
                User:{" "}
                {selected.user
                  ? selected.user.name || selected.user.email
                  : "Unknown"}
              </p>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Rating</label>
                <select
                  value={editRating}
                  onChange={(e) => setEditRating(Number(e.target.value))}
                  className="w-32 border rounded px-2 py-1 text-sm"
                >
                  {[1, 2, 3, 4, 5].map((value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Comment</label>
                <textarea
                  value={editComment}
                  onChange={(e) => setEditComment(e.target.value)}
                  rows={4}
                  className="w-full border rounded px-3 py-2 text-sm"
                />
              </div>

              <button
                type="button"
                onClick={handleUpdate}
                disabled={saving}
                className="px-4 py-2 rounded bg-red-600 text-white text-sm hover:bg-red-700 disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </>
          ) : (
            <p className="text-sm text-gray-600">
              Select a review from the list to view and edit details.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

