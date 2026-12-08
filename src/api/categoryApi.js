import { api } from "./client";

export const getCategories = () => api.get("/api/v1/categories");
