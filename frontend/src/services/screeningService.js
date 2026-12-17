import api from "./api.js";

export const getScreenings = (movieId) =>
  api.get("/screenings", { params: movieId ? { movieId } : undefined });
export const getAdminScreenings = () => api.get("/screenings/admin");
export const createScreening = (payload) => api.post("/screenings", payload);
export const deleteScreening = (id) => api.delete(`/screenings/${id}`);
