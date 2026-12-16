import api from "./api";

export const careSkillApi = {
  list: () => api.get("/care-skills/all"),
  unused: () => api.get("/care-skills/unused"),
  create: (data) => api.post("/care-skills/save", data),
  update: (id, data) => api.put(`/care-skills/update/${id}`, data),
  remove: (id) => api.delete(`/care-skills/delete/${id}`)
};

export const zoneApi = {
  list: () => api.get("/zones/all"),
  free: () => api.get("/zones/free"),
  create: (data) => api.post("/zones/save", data),
  update: (id, data) => api.put(`/zones/update/${id}`, data),
  remove: (id) => api.delete(`/zones/delete/${id}`)
};

export const caregiverApi = {
  list: () => api.get("/caregivers/all"),
  bySkill: (name) => api.get("/caregivers/by-care-skill", { params: { name } }),
  create: (data) => api.post("/caregivers/save", data),
  update: (id, data) => api.put(`/caregivers/update/${id}`, data),
  remove: (id) => api.delete(`/caregivers/delete/${id}`),
  assignZone: (id, zoneNumber) =>
    api.patch(`/caregivers/${id}/zone`, null, { params: { zoneNumber } })
};

export const recipientApi = {
  list: () => api.get("/care-recipients/all"),
  byLastName: (lastName) => api.get("/care-recipients/by-last-name", { params: { lastName } }),
  byCaregiver: (id) => api.get(`/care-recipients/of-caregiver/${id}`),
  create: (data) => api.post("/care-recipients/save", data),
  update: (id, data) => api.put(`/care-recipients/update/${id}`, data),
  remove: (id) => api.delete(`/care-recipients/delete/${id}`)
};

export const homeVisitApi = {
  list: () => api.get("/home-visits/all"),
  byStatus: (status) => api.get("/home-visits/by-status", { params: { status } }),
  between: (start, end) => api.get("/home-visits/between", { params: { start, end } }),
  stats: () => api.get("/home-visits/stats/by-status"),
  create: (data) => api.post("/home-visits/save", data),
  update: (id, data) => api.put(`/home-visits/update/${id}`, data),
  changeStatus: (id, status) => api.patch(`/home-visits/${id}/status`, null, { params: { status } }),
  remove: (id) => api.delete(`/home-visits/delete/${id}`)
};

export const careNoteApi = {
  byRecipient: (nationalId) => api.get(`/care-notes/care-recipient/${encodeURIComponent(nationalId)}`),
  create: (homeVisitId, data) =>
    api.post("/care-notes/save", data, { params: { homeVisitId } }),
  remove: (id) => api.delete(`/care-notes/delete/${id}`)
};

export const dashboardApi = {
  summary: () => api.get("/dashboard/summary")
};
