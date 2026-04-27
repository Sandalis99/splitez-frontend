import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  me: () => api.get("/auth/me"),
};





export const usersApi = {
  search: (q) => api.get(`/users/search?q=${q}`),
};

export const groupsApi = {
  getAll: () => api.get("/groups"),
  getById: (id) => api.get(`/groups/${id}`),
  create: (data) => api.post("/groups", data),
  update: (id, data) => api.patch(`/groups/${id}`, data),
  delete: (id) => api.delete(`/groups/${id}`),
};

export const expensesApi = {
  getAll: (groupId) => api.get(groupId ? `/expenses?groupId=${groupId}` : "/expenses"),
  create: (data) => api.post("/expenses", data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  delete: (id) => api.delete(`/expenses/${id}`),
  getBalances: () => api.get("/expenses/balances/me"),
};

export const settlementsApi = {
  getAll: () => api.get("/settlements"),
  create: (data) => api.post("/settlements", data),
  delete: (id) => api.delete(`/settlements/${id}`),
};

export const profileApi = {
  get: () => api.get("/profile"),
  update: (data) => api.patch("/profile", data),
  changePassword: (data) => api.patch("/profile/password", data),
};

export default api;