import { useEffect, useState } from "react";
import {
  fetchStaff,
  createStaff,
  deleteStaff,
  updateStaff,
} from "../api/staffApi";
import { Plus, PencilLine, Trash2 } from "lucide-react";

import AddStaffModal from "../components/AddStaffModal.jsx";

const ManageStaff = () => {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState(null);

  const loadStaff = async () => {
    try {
      const { data } = await fetchStaff();
      setStaff(data.staff);
      setLoading(false);
    } catch {
      alert("Failed to load staff");
    }
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const handleSaveStaff = async (data, id) => {
    try {
      if (id) {
        await updateStaff(id, data);
      } else {
        await createStaff(data);
      }
      setShowModal(false);
      setSelectedStaff(null);
      loadStaff();
    } catch (err) {
      alert(err.response?.data?.message || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await deleteStaff(id);
      loadStaff();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete staff");
    }
  };

  const openEditModal = (staff) => {
    setSelectedStaff(staff);
    setShowModal(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 bg-[#FAF8F4] min-h-screen">

      {/* Header */}
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-3xl font-semibold text-[#2B2B2B]">
            Staff Management
          </h1>
          <p className="text-gray-500 mt-1">
            Manage hotel employees and departments
          </p>
        </div>

        <button
          onClick={() => {
            setSelectedStaff(null);
            setShowModal(true);
          }}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl 
                   bg-[#2B2B2B] text-white hover:bg-black transition shadow"
        >
          <Plus size={18} />
          Add Staff
        </button>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.08)] overflow-hidden">

        {loading ? (
          <div className="p-12 text-center text-gray-500">
            Loading staff...
          </div>
        ) : staff.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            No staff members found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">

              {/* Header */}
              <thead className="bg-[#F6F4EF] text-xs uppercase tracking-wide text-gray-600">
                <tr>
                  <th className="px-6 py-4">Employee</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Salary</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>

              {/* Body */}
              <tbody className="divide-y divide-gray-100">
                {staff.map((s) => (
                  <tr
                    key={s._id}
                    className="hover:bg-[#FAF8F4] transition"
                  >
                    <td className="px-6 py-4">
                      <p className="font-medium text-[#2B2B2B]">
                        {s.user?.name || "Unknown"}
                      </p>
                      <p className="text-xs text-gray-500">
                        {s.user?.email || "No Email"}
                      </p>
                    </td>

                    <td className="px-6 py-4 capitalize">
                      <span className="px-3 py-1 text-xs rounded-full bg-black/5 text-gray-700">
                        {s.department}
                      </span>
                    </td>

                    <td className="px-6 py-4 font-semibold text-gray-800">
                      Rs. {s.salary}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => openEditModal(s)}
                          className="w-9 h-9 flex items-center justify-center rounded-lg 
                                   bg-black/5 hover:bg-black/10 text-gray-700 transition"
                          title="Edit Staff"
                        >
                          <PencilLine size={18} />
                        </button>

                        <button
                          onClick={() => handleDelete(s._id)}
                          className="w-9 h-9 flex items-center justify-center rounded-lg 
                                   bg-red-50 hover:bg-red-100 text-red-600 transition"
                          title="Delete Staff"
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
      {showModal && (
        <AddStaffModal
          staff={selectedStaff}
          onClose={() => {
            setShowModal(false);
            setSelectedStaff(null);
          }}
          onSave={handleSaveStaff}
        />
      )}
    </div>
  );

};

export default ManageStaff;
