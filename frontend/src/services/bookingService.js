import api from "./api.js";

export const getMyBookings = () => api.get("/bookings/mine");
export const createBooking = (payload) => api.post("/bookings", payload);
