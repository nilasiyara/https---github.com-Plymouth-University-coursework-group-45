import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { StaffContext } from "../../context/StaffContext.jsx";
import { Eye, EyeOff } from "lucide-react";
import logoNew from "../../assets/logo_new.png";

export default function StaffLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Use the context function which includes the "Department Fetching" logic
  const { loginStaff } = useContext(StaffContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // --- THE FIX ---
      // We pass email/password to the Context. 
      // The Context will:
      // 1. Log in via API
      // 2. Save the token
      // 3. Fetch the Department (Manager/Receptionist) automatically
      const result = await loginStaff(email, password);

      if (result.success) {
        navigate("/staff/dashboard");
      } else {
        setError(result.message || "Login failed");
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f1e8] flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute left-10 top-20 opacity-10 text-[200px] select-none">✿</div>
      <div className="absolute right-16 bottom-20 opacity-10 text-[180px] select-none">❀</div>

      <div className="w-full max-w-md bg-[#fbf8f3] rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-full overflow-hidden bg-[#b07a61] mx-auto mb-4 flex items-center justify-center">
            <img
              src={logoNew}
              alt="Villa Grande logo"
              className="w-12 h-12 object-cover"
            />
          </div>
          <h1 className="text-2xl font-serif text-[#3a2f2a]">Staff Portal</h1>
          <p className="text-sm text-gray-500 mt-1">Log in to manage hotel operations</p>
        </div>

        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-100 p-3 rounded">{error}</div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs uppercase tracking-wide text-gray-500 mb-1">Email Address</label>
            <input
              type="email"
              placeholder="staff@hotel.com"
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-[#b07a61]"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5 focus:outline-none focus:ring-1 focus:ring-[#b07a61]"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full mt-2 py-3 rounded-lg text-white tracking-widest text-sm font-medium transition shadow-md ${loading ? "bg-gray-400" : "bg-[#a66a52] hover:bg-[#8f5945]"}`}
          >
            {loading ? "LOGGING IN..." : "CONFIRM ACCESS"}
          </button>
        </form>

        <div className="text-center mt-6 text-sm text-gray-500">
          Are you an Admin? <Link to="/admin/login" className="text-[#a66a52] font-medium">Admin Panel</Link>
        </div>
      </div>
    </div>
  );
}
