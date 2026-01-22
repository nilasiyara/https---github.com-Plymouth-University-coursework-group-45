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

// Services API
export const fetchServices = () => API.get("/services");

export const createService = (data) => API.post("/services", data);

export const updateService = (id, data) =>
  API.put(`/services/${id}`, data);

export const deleteService = (id) =>
  API.delete(`/services/${id}`);
