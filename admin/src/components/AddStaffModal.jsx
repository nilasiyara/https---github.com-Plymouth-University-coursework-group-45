import { useEffect, useState } from "react";

const AddStaffModal = ({ onClose, onSave, staff }) => {
  const isEdit = Boolean(staff);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    department: "receptionist",
    salary: "",
  });

  useEffect(() => {
    if (staff) {
      setFormData({
        name: staff.user?.name || "",
        email: staff.user?.email || "",
        password: "",
        department: staff.department,
        salary: staff.salary,
      });
    }
  }, [staff]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData, staff?._id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
      <div className="bg-[#FAF8F4] w-full max-w-xl rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.25)]">

        {/* Header */}
        <div className="px-8 py-6 border-b border-black/5 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-semibold text-[#2B2B2B]">
              {isEdit ? "Edit Staff Member" : "Add Staff Member"}
            </h2>
            <p className="text-sm text-gray-500">
              Employee details & department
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
          className="px-8 py-6 grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          <LuxuryInput
            label="Full Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
          />

          <LuxuryInput
            label="Email Address"
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
          />

          {!isEdit && (
            <LuxuryInput
              label="Temporary Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
            />
          )}

          <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
              Department
            </label>
            <select
              name="department"
              value={formData.department}
              onChange={handleChange}
              className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm
                       focus:outline-none focus:ring-2 focus:ring-[#C2A26C]"
            >
              <option value="manager">Manager</option>
              <option value="receptionist">Receptionist</option>
            </select>
          </div>

          <LuxuryInput
            label="Salary (Rs.)"
            type="number"
            name="salary"
            value={formData.salary}
            onChange={handleChange}
          />

          {/* Footer */}
          <div className="col-span-2 flex justify-end gap-3 pt-6 border-t border-black/5">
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
              {isEdit ? "Update Staff" : "Save Staff"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddStaffModal;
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
