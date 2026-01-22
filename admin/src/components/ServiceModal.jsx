import { useEffect, useState } from "react";

const ServiceModal = ({ onClose, onSave, service }) => {
  const isEdit = Boolean(service);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    isAvailable: true,
  });

  useEffect(() => {
    if (service) {
      setFormData({
        name: service.name,
        description: service.description || "",
        price: service.price,
        isAvailable: service.isAvailable,
      });
    }
  }, [service]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]:
        name === "isAvailable" ? value === "true" : value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData, service?._id);
  };

 return (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
    <div className="bg-[#FAF8F4] w-full max-w-xl rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.25)]">

      {/* Header */}
      <div className="px-8 py-6 border-b border-black/5 flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold text-[#2B2B2B]">
            {isEdit ? "Edit Service" : "Add Service"}
          </h2>
          <p className="text-sm text-gray-500">
            Service details and availability
          </p>
        </div>

        <button
          onClick={onClose}
          className="w-9 h-9 rounded-full hover:bg-black/5 transition"
        >
          ✕
        </button>
      </div>

      {/* Body */}
      <form
        onSubmit={handleSubmit}
        className="px-8 py-6 space-y-5"
      >
        <LuxuryInput
          label="Service Name"
          name="name"
          value={formData.name}
          onChange={handleChange}
        />

        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm
                       focus:outline-none focus:ring-2 focus:ring-[#C2A26C]"
          />
        </div>

        <LuxuryInput
          label="Price (LKR)"
          type="number"
          name="price"
          value={formData.price}
          onChange={handleChange}
        />

        <div>
          <label className="text-sm font-medium text-gray-700 mb-1 block">
            Availability
          </label>
          <select
            name="isAvailable"
            value={formData.isAvailable}
            onChange={handleChange}
            className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm
                       focus:outline-none focus:ring-2 focus:ring-[#C2A26C]"
          >
            <option value="true">Available</option>
            <option value="false">Unavailable</option>
          </select>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 pt-6 border-t border-black/5">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 rounded-xl text-gray-700 hover:bg-black/5 transition"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-7 py-2 rounded-xl bg-[#2B2B2B] text-white hover:bg-black transition"
          >
            {isEdit ? "Update Service" : "Create Service"}
          </button>
        </div>
      </form>
    </div>
  </div>
);

};

export default ServiceModal;


function LuxuryInput({ label, ...props }) {
  return (
    <div>
      <label className="text-sm font-medium text-gray-700 mb-1 block">
        {label}
      </label>
      <input
        {...props}
        required
        className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm
                   focus:outline-none focus:ring-2 focus:ring-[#C2A26C]"
      />
    </div>
  );
}
