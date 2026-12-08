import { api } from "./client";

export const sentFriendRequest = (toUserId) =>
  api.post("/api/v1/friends/requests", { toUserId });

export const getReceivedRequests = () =>
  api.get("/api/v1/friends/requests/received");

export const getSentRequests = () => api.get("/api/v1/friends/requests/sent");

export const acceptRequest = (friendId) =>
  api.patch(`/api/v1/friends/requests/${friendId}/accept`);

export const getFriends = () => api.get("/api/v1/friends");

export const deleteFriend = (friendId) =>
  api.delete(`/api/v1/friends/${friendId}`);

export const getFriendDetail = (friendId) =>
  api.get(`/api/v1/friends/${friendId}`);
