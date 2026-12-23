import api from "./api.js";

export const getStats = () => api.get("/admin/stats");
export const releaseMovie = (id) => api.patch(`/admin/movies/${id}/release`);
export const unreleaseMovie = (id) => api.patch(`/admin/movies/${id}/unrelease`);