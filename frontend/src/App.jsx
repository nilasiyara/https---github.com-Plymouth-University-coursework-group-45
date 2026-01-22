import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import Story from "./pages/Story";
import RoomDetails from "./pages/RoomDetails";
import Faq from "./pages/Faq";
import User from "./pages/User";
import Bookings from "./pages/Bookings";
import Rooms from "./pages/Rooms";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/user" element={<User />} />
        <Route path="/bookings" element={<Bookings />} />
        <Route path="/faq" element={<Faq />} />
        <Route path="/story" element={<Story />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/rooms/:roomId" element={<RoomDetails />} />
        <Route path="*" element={<h2>Page Not Found</h2>} />
      </Routes>
    </Router>
  );
}

export default App;
