import { createContext, useState, useEffect } from "react";
import axios from "axios";

export const StaffContext = createContext();

export const StaffProvider = ({ children }) => {
  const [staff, setStaff] = useState(null);
  const [loading, setLoading] = useState(true);

  const getToken = () => {
    return localStorage.getItem("token");
  };

  useEffect(() => {
    try {
      const savedStaff = localStorage.getItem("staff");
      if (savedStaff) {
        const parsed = JSON.parse(savedStaff);
        setStaff(parsed);
      }
    } catch {
      localStorage.removeItem("staff");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchStaffDepartment = async (basicUser) => {
    try {
      const token = getToken();
      // We fetch ALL staff and find the one matching our User ID
      // (This assumes your frontend has permission to list staff)
      const { data } = await axios.get("http://localhost:5000/api/staff", {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Find the staff record linked to this user's ID
      const myStaffProfile = data.staff.find(s => s.user._id === basicUser.id || s.user === basicUser.id);

      if (myStaffProfile) {
        // Create a new user object with the added department
        const updatedUser = {
          ...basicUser,
          department: myStaffProfile.department // "manager" or "receptionist"
        };

        // Update State and LocalStorage so Sidebar sees it immediately
        setStaff(updatedUser);
        localStorage.setItem("user", JSON.stringify(updatedUser));
      }
    } catch (error) {
      console.error("Could not fetch staff department:", error);
    }
  };

  // inside loginStaff function in StaffContext.jsx
  // In your StaffContext.jsx

  const loginStaff = async (email, password) => {
    try {
      setLoading(true);
      // 1. Call the login endpoint
      const { data } = await axios.post("http://localhost:5000/api/auth/login", {
        email,
        password,
      });

      if (data.success) {
        // 2. Save Token
        localStorage.setItem("token", data.token);

        // 3. Save Staff Data DIRECTLY from login response
        // Do NOT call fetchStaffDepartment() here.

        const staffData = {
          ...data.user,
          // Ensure we capture the department sent by the backend
          department: data.user.department
        };

        localStorage.setItem("staff", JSON.stringify(staffData));
        setStaff(staffData); // Update state

        return { success: true };
      }
    } catch (error) {
      console.error("Login failed:", error);
      return {
        success: false,
        message: error.response?.data?.message || "Login failed"
      };
    } finally {
      setLoading(false);
    }
  };

  const logoutStaff = () => {
    setStaff(null);
    localStorage.removeItem("staff");
    localStorage.removeItem("token");
  };

  return (
    <StaffContext.Provider value={{ staff, loginStaff, logoutStaff, loading }}>
      {children}
    </StaffContext.Provider>
  );
};
