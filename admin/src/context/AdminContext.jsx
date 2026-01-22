import { createContext, useEffect, useState } from "react";

export const AdminContext = createContext();

export const AdminProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load admin safely
  useEffect(() => {
    try {
      const savedAdmin = localStorage.getItem("admin");
      if (savedAdmin) {
        const parsed = JSON.parse(savedAdmin);
        if (parsed.role === "admin") {
          setAdmin(parsed);
        }
      }
    } catch {
      localStorage.removeItem("admin");
    } finally {
      setLoading(false);
    }
  }, []);

  const loginAdmin = (adminData) => {
    setAdmin(adminData);
    localStorage.setItem("admin", JSON.stringify(adminData));
  };

  const logoutAdmin = () => {
    setAdmin(null);
    localStorage.removeItem("admin");
    localStorage.removeItem("token");
  };

  return (
    <AdminContext.Provider value={{ admin, loginAdmin, logoutAdmin, loading }}>
      {children}
    </AdminContext.Provider>
  );
};
