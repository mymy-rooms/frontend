import { api } from "./client";

export const createDiary = (payload) => api.post("/api/v1/diaries", payload);

export const getDiaries = () => api.get("/api/v1/diaries");

export const getDiary = (diaryId) => api.get(`/api/v1/diaries/${diaryId}`);

export const updateDiary = (diaryId, payload) =>
  api.patch(`/api/v1/diaries/${diaryId}`, payload);

export const deleteDiary = (diaryId) =>
  api.delete(`/api/v1/diaries/${diaryId}`);
