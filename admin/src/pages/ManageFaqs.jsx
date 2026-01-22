import { useContext, useEffect, useState } from "react";
import { AdminContext } from "../context/AdminContext.jsx";
import { Trash2 } from "lucide-react";

export default function ManageFaqs() {
  const { admin } = useContext(AdminContext);
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [answerText, setAnswerText] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchFaqs = async () => {
    if (!admin) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/faqs", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to load FAQs");
      }

      setFaqs(data.faqs || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
  }, [admin]);

  const handleSelect = (faq) => {
    setSelected(faq);
    setAnswerText(faq.answer || "");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this FAQ?")) return;

    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`http://localhost:5000/api/faqs/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to delete FAQ");
      }

      setFaqs((prev) => prev.filter((f) => f._id !== id));
      if (selected && selected._id === id) {
        setSelected(null);
        setAnswerText("");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSave = async () => {
    if (!selected) return;
    if (!answerText.trim()) return;

    try {
      setSaving(true);
      const token = localStorage.getItem("token");
      const res = await fetch(
        `http://localhost:5000/api/faqs/${selected._id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ answer: answerText.trim() }),
        }
      );
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to save reply");
      }

      setFaqs((prev) =>
        prev.map((f) => (f._id === data.faq._id ? data.faq : f))
      );
      setSelected(data.faq);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">FAQ Inbox</h1>
          <p className="text-gray-600 text-sm">
            View guest questions and send replies.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchFaqs}
          disabled={loading}
          className="px-3 py-1.5 rounded text-sm border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          Refresh
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow border border-gray-200 p-4">
          {loading ? (
            <p className="text-sm text-gray-600">Loading FAQs...</p>
          ) : error ? (
            <p className="text-sm text-red-600">{error}</p>
          ) : faqs.length === 0 ? (
            <p className="text-sm text-gray-600">
              No questions have been submitted yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b border-gray-100">
                    <th className="py-2 pr-4">Question</th>
                    <th className="py-2 pr-4">User</th>
                    <th className="py-2 pr-4">User ID</th>
                    <th className="py-2">Status</th>
                    <th className="py-2 w-10"></th>
                  </tr>
                </thead>
                <tbody>
                  {faqs.map((faq) => (
                    <tr
                      key={faq._id}
                      onClick={() => handleSelect(faq)}
                      className={`cursor-pointer border-b border-gray-50 hover:bg-gray-50 ${selected && selected._id === faq._id
                        ? "bg-gray-50"
                        : ""
                        }`}
                    >
                      <td className="py-2 pr-4 max-w-xs truncate">
                        {faq.question}
                      </td>
                      <td className="py-2 pr-4">
                        {faq.user
                          ? faq.user.name || faq.user.email
                          : "Unknown"}
                      </td>
                      <td className="py-2 pr-4 text-xs font-mono">
                        {faq.user ? faq.user._id : "N/A"}
                      </td>
                      <td className="py-2">
                        {faq.answer ? (
                          <span className="inline-flex px-2 py-1 rounded-full text-xs bg-green-100 text-green-700">
                            Answered
                          </span>
                        ) : (
                          <span className="inline-flex px-2 py-1 rounded-full text-xs bg-yellow-100 text-yellow-700">
                            Waiting
                          </span>
                        )}
                      </td>
                      <td className="py-2 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(faq._id);
                          }}
                          className="p-1 text-gray-400 hover:text-red-600 rounded-full hover:bg-red-50 transition"
                          title="Delete FAQ"
                        >
                          <Trash2 size={16} />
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
              <div className="mb-3">
                <p className="text-xs uppercase tracking-wide text-gray-500">
                  Selected question
                </p>
                <p className="text-sm text-gray-700 mt-1">
                  {selected.user
                    ? `${selected.user.name || selected.user.email} · ${selected.user._id
                    }`
                    : "Unknown user"}
                </p>
              </div>

              <div className="mb-3">
                <p className="text-xs text-gray-500 mb-1">Question</p>
                <p className="text-sm text-gray-900">{selected.question}</p>
              </div>

              <div className="mb-3">
                <p className="text-xs text-gray-500 mb-1">Reply</p>
                <textarea
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 min-h-[120px]"
                  placeholder="Type your reply to this guest..."
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => handleDelete(selected._id)}
                  className="px-4 py-2 rounded border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition"
                >
                  Delete
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !answerText.trim()}
                  className="px-5 py-2 rounded bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {saving ? "Saving..." : "Send reply"}
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-gray-600">
              Select a question from the list to view details and send a reply.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
