import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { UserContext } from "../context/UserContext";

export default function Faq() {
  const { user } = useContext(UserContext);
  const navigate = useNavigate();
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [input, setInput] = useState("");

  const fetchFaqs = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/faqs/my", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to load your questions");
      } else {
        setFaqs(data.faqs || []);
      }
    } catch (err) {
      setError("Network error while loading your questions");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
  }, [user]);

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const questionText = input.trim();

    setInput("");
    setError("");

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("http://localhost:5000/api/faqs/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ question: questionText }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to send your question");
      } else {
        setFaqs((prev) => [...prev, data.faq]);
      }
    } catch (err) {
      setError("Network error while sending your question");
    }
  };

  const messages = [];
  faqs.forEach((f) => {
    messages.push({
      id: `${f._id}-q`,
      from: "user",
      text: f.question,
      time: f.createdAt,
    });
    if (f.answer) {
      messages.push({
        id: `${f._id}-a`,
        from: "admin",
        text: f.answer,
        time: f.updatedAt || f.createdAt,
      });
    }
  });
  messages.sort((a, b) => new Date(a.time) - new Date(b.time));

  if (!user) {
    return (
      <div className="min-h-screen bg-[#f5efe7] flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="bg-white rounded-xl shadow-md px-8 py-10 max-w-md w-full text-center">
            <h1 className="text-2xl font-semibold mb-3">Sign in to chat</h1>
            <p className="text-sm text-gray-600 mb-4">
              Please log in to send questions to our team.
            </p>
            <button
              onClick={() => navigate("/login")}
              className="px-6 py-2 rounded-full bg-amber-800 text-white text-sm font-semibold hover:bg-amber-900 transition"
            >
              Login
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5efe7] flex flex-col">
      <Navbar />

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="bg-white rounded-3xl shadow-xl border border-[#e8dccd] max-w-2xl w-full flex flex-col h-[540px]">
          <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-gray-500">
                Guest help
              </p>
              <h1 className="text-lg font-semibold text-gray-900">
                FAQ chat with reception
              </h1>
            </div>
            <button
              type="button"
              onClick={fetchFaqs}
              className="text-xs font-medium text-amber-800 hover:text-amber-900 disabled:opacity-50"
              disabled={loading}
            >
              Refresh
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-[#f9f3ea]">
            {loading && (
              <p className="text-sm text-gray-600">Loading your questions...</p>
            )}
            {error && !loading && (
              <p className="text-sm text-red-600">{error}</p>
            )}

            {!loading && !error && messages.length === 0 && (
              <div className="text-sm text-gray-600">
                <p className="mb-2">
                  Ask a question about your stay, bookings, or services. Our
                  team will reply and it will appear here.
                </p>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.from === "user" ? "justify-end" : "justify-start"
                  }`}
              >
                <div
                  className={`max-w-[75%] rounded-2xl px-3 py-2 text-sm ${msg.from === "user"
                    ? "bg-amber-700 text-white rounded-br-sm"
                    : "bg-white text-gray-800 rounded-bl-sm border border-[#e8dccd]"
                    }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAsk}
            className="px-4 py-4 border-t border-gray-100 flex items-center gap-3"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question here..."
              className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 bg-[#fdf9f4]"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-full bg-amber-800 text-white text-sm font-semibold hover:bg-amber-900 transition"
            >
              Ask
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
