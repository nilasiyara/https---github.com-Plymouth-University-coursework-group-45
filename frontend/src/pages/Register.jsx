import { useState } from "react";
import { useNavigate } from "react-router-dom";
import logoNew from "../assets/logo_new.png";

export default function Register() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    try {
      const res = await fetch("http://localhost:5000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Something went wrong");
      } else {
        setSuccess("Registration successful! Redirecting you to login.");
        setTimeout(() => navigate("/login"), 900);
      }
    } catch {
      setError("Network error. Please check your connection and try again.");
    }
  };

  return (
    <div className="min-h-screen flex bg-[#f5efe7] text-gray-900">
      <div className="relative hidden lg:flex w-1/2 items-center justify-center overflow-hidden">
        <img
          src="https://images.pexels.com/photos/271639/pexels-photo-271639.jpeg?auto=compress&cs=tinysrgb&w=1600"
          alt="Suite at Villa Grande"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/40 to-black/70" />
        <div className="relative max-w-md px-10 text-white">
          <div className="flex items-center gap-3 mb-6">
            <div className="h-9 w-9 rounded-full overflow-hidden bg-amber-800 flex items-center justify-center">
              <img
                src={logoNew}
                alt="Villa Grande logo"
                className="h-9 w-9 object-cover"
              />
            </div>
            <div>
              <p className="text-[10px] tracking-[0.35em] uppercase text-gray-300">
                Luxury
              </p>
              <p className="text-lg md:text-xl font-semibold tracking-wide">
                Villa Grande
              </p>
            </div>
          </div>
          <h1 className="text-3xl md:text-4xl font-serif leading-tight mb-4">
            Begin your Villa Grande story
          </h1>
          <p className="text-sm md:text-base text-gray-200 leading-7">
            Create an account to save favourite suites, manage bookings, and
            return to the coast whenever you need a quieter chapter.
          </p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white/90 backdrop-blur-sm rounded-3xl shadow-xl border border-[#e8dccd] px-8 py-10">
          <div className="flex items-center justify-between mb-6">
            <button
              type="button"
              onClick={() => navigate("/")}
              className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.18em] uppercase text-gray-500 hover:text-amber-800 transition-colors"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-gray-300 bg-white shadow-sm">
                <span className="-ml-0.5 text-sm">←</span>
              </span>
              <span>Back</span>
            </button>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-[0.25em] text-gray-500">
                Guest registration
              </p>
              <h2 className="text-2xl font-semibold mt-1">Create account</h2>
            </div>
          </div>

          {error && (
            <div className="mb-4 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 shadow-sm">
              <span className="mt-0.5 text-base">!</span>
              <p>{error}</p>
            </div>
          )}

          {success && (
            <div className="mb-4 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 shadow-sm">
              <span className="mt-0.5 text-base">✓</span>
              <p>{success}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block mb-1 text-xs font-semibold tracking-[0.18em] uppercase text-gray-600">
                Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700 bg-white/80"
                required
              />
            </div>

            <div>
              <label className="block mb-1 text-xs font-semibold tracking-[0.18em] uppercase text-gray-600">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700 bg-white/80"
                required
              />
            </div>

            <div>
              <label className="block mb-1 text-xs font-semibold tracking-[0.18em] uppercase text-gray-600">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-700 focus:border-amber-700 bg-white/80"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full mt-2 bg-amber-800 text-white py-2.5 rounded-full text-xs font-bold tracking-[0.22em] uppercase hover:bg-amber-900 transition-colors duration-300"
            >
              Register
            </button>
          </form>

          <p className="text-xs mt-6 text-center text-gray-600">
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="text-amber-800 font-semibold hover:text-amber-900 underline-offset-4 hover:underline"
            >
              Login
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
