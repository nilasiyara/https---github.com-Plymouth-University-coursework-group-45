import { useContext } from "react";
import { UserContext } from "../context/UserContext";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

export default function User() {
  const { user, logout } = useContext(UserContext);

  if (!user) {
    return (
      <div className="min-h-screen bg-[#f5efe7] flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="bg-white rounded-xl shadow-md px-8 py-10 max-w-md w-full text-center">
            <h1 className="text-2xl font-semibold mb-3">You are not logged in</h1>
            <p className="text-sm text-gray-600">
              Please sign in from the home page to view your details.
            </p>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5efe7] flex flex-col">
      <Navbar />

      <div className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="bg-white rounded-3xl shadow-xl border border-[#e8dccd] px-8 py-10 max-w-lg w-full">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-12 w-12 rounded-full bg-amber-800 text-white flex items-center justify-center text-lg font-semibold uppercase">
              {(user.name || user.email || "U").charAt(0)}
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.25em] text-gray-500">
                Guest profile
              </p>
              <h1 className="text-2xl font-semibold">
                {user.name || "Guest"}
              </h1>
            </div>
          </div>

          <div className="space-y-4 text-sm">
            {user.email && (
              <div className="flex justify-between border-b border-gray-100 pb-3">
                <span className="text-gray-500">Email</span>
                <span className="font-medium text-gray-900">{user.email}</span>
              </div>
            )}
            {user.role && (
              <div className="flex justify-between border-b border-gray-100 pb-3">
                <span className="text-gray-500">Role</span>
                <span className="font-medium text-gray-900">{user.role}</span>
              </div>
            )}
            {user._id && (
              <div className="flex justify-between border-b border-gray-100 pb-3">
                <span className="text-gray-500">ID</span>
                <span className="font-mono text-xs text-gray-800">
                  {user._id}
                </span>
              </div>
            )}
          </div>

          <button
            onClick={logout}
            className="w-full mt-6 py-2.5 rounded-full bg-red-50 text-red-600 text-sm font-semibold hover:bg-red-100 transition"
          >
            Logout
          </button>
        </div>
      </div>

      <Footer />
    </div>
  );
}
