import { useEffect, useState } from "react";
import {
  fetchServices,
  createService,
  updateService,
  deleteService,
} from "../api/serviceApi";
import { Plus, PencilLine, Trash2 } from "lucide-react";

import ServiceModal from "../components/ServiceModal";

const ManageServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  const loadServices = async () => {
    try {
      const { data } = await fetchServices();
      setServices(data.services || data);
      setLoading(false);
    } catch {
      alert("Failed to load services");
    }
  };

  useEffect(() => {
    loadServices();
  }, []);

  const handleSaveService = async (data, id) => {
    try {
      if (id) {
        await updateService(id, data);
      } else {
        await createService(data);
      }
      setShowModal(false);
      setSelectedService(null);
      loadServices();
    } catch (err) {
      alert(err.response?.data?.message || "Operation failed");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this service?")) return;
    try {
      await deleteService(id);
      loadServices();
    } catch (error) {
      alert(error.response?.data?.message || "Failed to delete service");
    }
  };

  return (
  <div className="max-w-7xl mx-auto px-6 py-8 bg-[#FAF8F4] min-h-screen">

    {/* Header */}
    <div className="flex justify-between items-center mb-10">
      <div>
        <h1 className="text-3xl font-semibold text-[#2B2B2B]">
          Service Management
        </h1>
        <p className="text-gray-500 mt-1">
          Manage hotel services and pricing
        </p>
      </div>

      <button
        onClick={() => {
          setSelectedService(null);
          setShowModal(true);
        }}
        className="flex items-center gap-2 px-6 py-2.5 rounded-xl 
                   bg-[#2B2B2B] text-white hover:bg-black transition shadow"
      >
        <Plus size={18} />
        Add Service
      </button>
    </div>

    {/* Table Card */}
    <div className="bg-white rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.08)] overflow-hidden">

      {loading ? (
        <div className="p-12 text-center text-gray-500">
          Loading services...
        </div>
      ) : services.length === 0 ? (
        <div className="p-12 text-center text-gray-500">
          No services found
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">

            {/* Table Head */}
            <thead className="bg-[#F6F4EF] text-xs uppercase tracking-wide text-gray-600">
              <tr>
                <th className="px-6 py-4">Service</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Price</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-gray-100">
              {services.map((s) => (
                <tr
                  key={s._id}
                  className="hover:bg-[#FAF8F4] transition"
                >
                  <td className="px-6 py-4 font-medium text-[#2B2B2B]">
                    {s.name}
                  </td>

                  <td className="px-6 py-4 text-sm text-gray-600 max-w-md">
                    {s.description || "—"}
                  </td>

                  <td className="px-6 py-4 font-semibold text-gray-800">
                    LKR {s.price}
                  </td>

                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 text-xs rounded-full font-medium
                        ${
                          s.isAvailable
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }
                      `}
                    >
                      {s.isAvailable ? "Available" : "Unavailable"}
                    </span>
                  </td>

                  <td className="px-6 py-4 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedService(s);
                          setShowModal(true);
                        }}
                        className="w-9 h-9 flex items-center justify-center rounded-lg 
                                   bg-black/5 hover:bg-black/10 text-gray-700 transition"
                        title="Edit Service"
                      >
                        <PencilLine size={18} />
                      </button>

                      <button
                        onClick={() => handleDelete(s._id)}
                        className="w-9 h-9 flex items-center justify-center rounded-lg 
                                   bg-red-50 hover:bg-red-100 text-red-600 transition"
                        title="Delete Service"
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
      <ServiceModal
        service={selectedService}
        onClose={() => {
          setShowModal(false);
          setSelectedService(null);
        }}
        onSave={handleSaveService}
      />
    )}
  </div>
);

};

export default ManageServices;
