import { useContext } from "react";
import { StaffContext } from "../../context/StaffContext";

export default function StaffDashboard() {
  const { staff } = useContext(StaffContext);

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Staff Dashboard</h1>
          <p className="text-gray-600">Welcome back, {staff?.name} ({staff?.role})</p>
        </div>
      </div>

      {/* Simple Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
          <h3 className="text-gray-500 text-sm font-medium">Today's Check-ins</h3>
          <p className="text-2xl font-bold text-gray-800">12</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
          <h3 className="text-gray-500 text-sm font-medium">Pending Bookings</h3>
          <p className="text-2xl font-bold text-gray-800">5</p>
        </div>

        <div className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
          <h3 className="text-gray-500 text-sm font-medium">Available Rooms</h3>
          <p className="text-2xl font-bold text-gray-800">8</p>
        </div>
      </div>

      <div className="mt-8 bg-white p-6 rounded shadow">
        <h2 className="text-lg font-bold mb-4">Quick Actions</h2>
        <div className="flex gap-4">
            <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                New Reservation
            </button>
            <button className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-50">
                View Schedule
            </button>
        </div>
      </div>
    </div>
  );
}