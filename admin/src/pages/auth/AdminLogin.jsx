import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AdminContext } from "../../context/AdminContext.jsx";
import { Eye, EyeOff } from "lucide-react";
import logoNew from "../../assets/logo_new.png";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const { loginAdmin } = useContext(AdminContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Login failed");
        return;
      }

      if (data.user.role !== "admin") {
        setError("Admins only");
        return;
      }

      loginAdmin(data.user);
      localStorage.setItem("token", data.token);
      navigate("/admin/dashboard");
    } catch {
      setError("Network error");
    }
  };

  return (
    <div className="min-h-screen bg-[#f6f1e8] flex items-center justify-center px-4 relative overflow-hidden">
      {/* Decorative shapes */}
      <div className="absolute left-10 top-20 opacity-10 text-[200px] select-none">✿</div>
      <div className="absolute right-16 bottom-20 opacity-10 text-[180px] select-none">❀</div>

      {/* Card */}
      <div className="w-full max-w-md bg-[#fbf8f3] rounded-2xl shadow-xl p-8">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-full overflow-hidden bg-[#b07a61] mx-auto mb-4 flex items-center justify-center">
            <img
              src={logoNew}
              alt="Villa Grande logo"
              className="w-12 h-12 object-cover"
            />
          </div>
          <h1 className="text-2xl font-serif text-[#3a2f2a]">
            Welcome Back
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Log in to access exclusive hotel management
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 text-sm text-red-600 bg-red-100 p-3 rounded">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs uppercase tracking-wide text-gray-500 mb-1">
              Email Address
            </label>
            <input
              type="email"
              placeholder="admin@hotel.com"
              className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5
                         focus:outline-none focus:ring-1 focus:ring-[#b07a61]"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <label className="text-xs uppercase tracking-wide text-gray-500">
                Password
              </label>
              <span className="text-xs text-[#b07a61] cursor-pointer">
                Forgot?
              </span>
            </div>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                className="w-full rounded-lg border border-gray-200 bg-white px-4 py-2.5
                           focus:outline-none focus:ring-1 focus:ring-[#b07a61]"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-2 py-3 rounded-lg
                       bg-[#a66a52] hover:bg-[#8f5945]
                       text-white tracking-widest text-sm font-medium
                       transition shadow-md"
          >
            CONFIRM ACCESS
          </button>
        </form>

        {/* Footer */}
        <div className="text-center mt-6 text-sm text-gray-500">
          Not an Admin?{" "}
          <Link to="/login" className="text-[#a66a52] font-medium">
            Staff Portal
          </Link>
        </div>

        
      </div>
    </div>
  );
}
