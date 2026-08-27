import api from "./axios";

export const createNotification = (data) => {
  return api.post("/notification/create", data);
};

export const createBulkNotifications = (data) => {
  return api.post("/notification/bulk", data);
};

export const getNotifications = () => {
  return api.get("/notification");
};