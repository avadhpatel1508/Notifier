import api from "./axios";

export const createNotification = (data) => {
  return api.post("/notification/create", data);
};

export const createBulkNotifications = (data) => {
  return api.post("/notification/bulk", data);
};

export const cancelScheduledNotification = (id) => {
  return api.post(`/notification/${id}/cancel`);
};

export const getNotifications = (params, signal) => {
  return api.get("/notification", { params, signal });
};