import api from "./api.js";

export const getMovies = (status) =>
  api.get("/movies", { params: status ? { status } : undefined });
export const getMovie = (id) => api.get(`/movies/${id}`);
export const createMovie = (payload) => api.post("/movies", payload);
export const updateMovie = (id, payload) => api.put(`/movies/${id}`, payload);
export const deleteMovie = (id) => api.delete(`/movies/${id}`);
