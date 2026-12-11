import { api } from "./client";

export const login = ({ username, password }) =>
  api.post("/api/v1/users/login", { username, password });

export const signUp = (payload) => api.post("/api/v1/users/signup", payload);

export const searchByNickname = (nickname) =>
  api.get("/api/v1/users/search", { params: { nickname } });

export const getMe = () => api.get("/api/v1/users/me");

export const updateSettings = (payload) =>
  api.patch("/api/v1/users/me/settings", payload);
