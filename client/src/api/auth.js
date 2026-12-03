import api from "./client";

export const register = (payload) => api.post("/users/register", payload);
export const login = (payload) => api.post("/users/login", payload);
