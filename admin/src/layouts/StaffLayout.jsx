import { Outlet } from "react-router-dom";
import StaffSidebar from "../pages/staff/StaffSidebar";

const StaffLayout = () => {
  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      <StaffSidebar />
      <main className="flex-1 p-6 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default StaffLayout;
