import { api } from "./client";

export const createStore = (payload) => api.post("/api/v1/stores", payload);

export const getStores = () => api.get("/api/v1/stores");

export const getStoreDetail = (storeId) => api.get(`/api/v1/stores/${storeId}`);
