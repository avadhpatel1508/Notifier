import api from "./axios";
export const getDashboardData = (activity, signal) => {
  return api.get("/dashboard", { params: { activity }, signal });
};