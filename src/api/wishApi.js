import { api } from "./client";

export const createWish = (roomId) => api.post(`/api/v1/rooms/${roomId}/wish`);

export const deleteWish = (roomId) =>
  api.delete(`/api/v1/rooms/${roomId}/wish`);

export const getWishes = () => api.get("/api/v1/wishes");

export const markDone = (wishId) => api.patch(`/api/v1/wishes/${wishId}`);
