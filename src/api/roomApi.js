import { api } from "./client";

export const createRoom = (payload) => api.post("/api/v1/rooms", payload);

export const getRooms = () => api.get("/api/v1/rooms");

export const getRoomDetail = (roomId) => api.get(`/api/v1/rooms/${roomId}`);

export const updateRoom = (roomId, payload) =>
  api.patch(`/api/v1/rooms/${roomId}`, payload);
