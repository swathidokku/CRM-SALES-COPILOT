import axios from "axios";

const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
});

// Automatically attach token to every request
API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

// AUTH
export const loginUser = (data) => API.post("/auth/login", data);
export const registerUser = (data) => API.post("/auth/register", data);

// LEADS
export const getLeads = () => API.get("/leads");
export const createLead = (data) => API.post("/leads", data);
export const getLeadById = (id) => API.get(`/leads/${id}`);
export const updateLead = (id, data) => API.put(`/leads/${id}`, data);
export const deleteLead = (id) => API.delete(`/leads/${id}`);
export const generateEmail = (id) => API.post(`/leads/${id}/generate-email`);

// DASHBOARD
export const getDashboardStats = () => API.get("/dashboard/stats");
export const getLeadStatusChart = () => API.get("/dashboard/lead-status-chart");
export const analyzeLead = (id) =>
  API.post(`/leads/${id}/analyze`);

export const getDealHealth = (id) =>
  API.post(`/leads/${id}/deal-health`);

export const rescueDeal = (id) =>
  API.post(`/leads/${id}/rescue-deal`);
export const getTeamStats = () => API.get("/team/stats");
// ACTIVITIES
export const getActivities = () => API.get("/activities");
// USERS
export const getUsers = () => API.get("/users");
export const deleteUser = (id) => API.delete(`/users/${id}`);
export const createUser = (data) => API.post("/auth/register", data);
export default API;