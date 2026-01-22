import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:5000/api",
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// Bookings
export const fetchBookings = () => API.get("/bookings");

export const cancelBooking = (id) =>
  API.put(`/bookings/${id}/cancel`);

export const completeBooking = (id) =>
  API.put(`/bookings/${id}/complete`);

export const updateBooking = (id, data) =>
  API.put(`/bookings/${id}`, data); // optional (date change etc)

export const deleteBooking = (id) =>
  API.delete(`/bookings/${id}`);
