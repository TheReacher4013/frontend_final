//sagale api ithun call hotil

const BASE_URL = "/api";

// Token helper
const getToken = () => localStorage.getItem("token");

const headers = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

const api = {
  // ---- AUTH ----
  login: async (email, password) => {
    const res = await fetch(`${BASE_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    return res.json();
  },

  getMe: async () => {
    const res = await fetch(`${BASE_URL}/auth/me`, { headers: headers() });
    return res.json();
  },

  // ---- ANALYTICS ----
  getOverview: async () => {
    const res = await fetch(`${BASE_URL}/analytics/overview`, { headers: headers() });
    return res.json();
  },
  getLeadsPerDay: async () => {
    const res = await fetch(`${BASE_URL}/analytics/leads-per-day`, { headers: headers() });
    return res.json();
  },
  getLeadsByStatus: async () => {
    const res = await fetch(`${BASE_URL}/analytics/leads-by-status`, { headers: headers() });
    return res.json();
  },
  getLeadsBySource: async () => {
    const res = await fetch(`${BASE_URL}/analytics/leads-by-source`, { headers: headers() });
    return res.json();
  },
  getSalesPerformance: async () => {
    const res = await fetch(`${BASE_URL}/analytics/sales-performance`, { headers: headers() });
    return res.json();
  },
  getConversionRate: async () => {
    const res = await fetch(`${BASE_URL}/analytics/conversion`, { headers: headers() });
    return res.json();
  },
  getCallStats: async () => {
    const res = await fetch(`${BASE_URL}/calls/stats`, { headers: headers() });
    return res.json();
  },

  // ---- USERS / STAFF ----
  getUsers: async () => {
    const res = await fetch(`${BASE_URL}/users`, { headers: headers() });
    return res.json();
  },
  createUser: async (data) => {
    const res = await fetch(`${BASE_URL}/users`, {
      method: "POST", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  updateUser: async (id, data) => {
    const res = await fetch(`${BASE_URL}/users/${id}`, {
      method: "PUT", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  deleteUser: async (id) => {
    const res = await fetch(`${BASE_URL}/users/${id}`, {
      method: "DELETE", headers: headers(),
    });
    return res.json();
  },
  changePassword: async (id, newPassword) => {
    const res = await fetch(`${BASE_URL}/users/${id}/password`, {
      method: "PUT", headers: headers(), body: JSON.stringify({ newPassword }),
    });
    return res.json();
  },

  // ---- LEADS ----
  getLeads: async (params = {}) => {
    const q = new URLSearchParams(params).toString();
    const res = await fetch(`${BASE_URL}/leads?${q}`, { headers: headers() });
    return res.json();
  },
  getLeadById: async (id) => {
    const res = await fetch(`${BASE_URL}/leads/${id}`, { headers: headers() });
    return res.json();
  },
  createLead: async (data) => {
    const res = await fetch(`${BASE_URL}/leads`, {
      method: "POST", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  updateLead: async (id, data) => {
    const res = await fetch(`${BASE_URL}/leads/${id}`, {
      method: "PUT", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  deleteLead: async (id) => {
    const res = await fetch(`${BASE_URL}/leads/${id}`, {
      method: "DELETE", headers: headers(),
    });
    return res.json();
  },

  // ---- NOTES ----
  getNotes: async (leadId) => {
    const res = await fetch(`${BASE_URL}/leads/${leadId}/notes`, { headers: headers() });
    return res.json();
  },
  addNote: async (leadId, note) => {
    const res = await fetch(`${BASE_URL}/leads/${leadId}/notes`, {
      method: "POST", headers: headers(), body: JSON.stringify({ note }),
    });
    return res.json();
  },
  deleteNote: async (leadId, noteId) => {
    const res = await fetch(`${BASE_URL}/leads/${leadId}/notes/${noteId}`, {
      method: "DELETE", headers: headers(),
    });
    return res.json();
  },

  // ---- FOLLOW UPS ----
  getFollowUps: async (leadId) => {
    const res = await fetch(`${BASE_URL}/leads/${leadId}/followups`, { headers: headers() });
    return res.json();
  },
  getTodayFollowUps: async () => {
    const res = await fetch(`${BASE_URL}/leads/followups/today`, { headers: headers() });
    return res.json();
  },
  addFollowUp: async (leadId, data) => {
    const res = await fetch(`${BASE_URL}/leads/${leadId}/followups`, {
      method: "POST", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  markFollowUpDone: async (id) => {
    const res = await fetch(`${BASE_URL}/leads/followups/${id}/done`, {
      method: "PUT", headers: headers(),
    });
    return res.json();
  },

  // ---- PRODUCTS ----
  getProducts: async () => {
    const res = await fetch(`${BASE_URL}/products`, { headers: headers() });
    return res.json();
  },
  createProduct: async (data) => {
    const res = await fetch(`${BASE_URL}/products`, {
      method: "POST", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  updateProduct: async (id, data) => {
    const res = await fetch(`${BASE_URL}/products/${id}`, {
      method: "PUT", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  deleteProduct: async (id) => {
    const res = await fetch(`${BASE_URL}/products/${id}`, {
      method: "DELETE", headers: headers(),
    });
    return res.json();
  },

  // ---- EXPENSE CATEGORIES ----
  getExpenseCategories: async () => {
    const res = await fetch(`${BASE_URL}/expenses/categories`, { headers: headers() });
    return res.json();
  },
  createExpenseCategory: async (data) => {
    const res = await fetch(`${BASE_URL}/expenses/categories`, {
      method: "POST", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  updateExpenseCategory: async (id, data) => {
    const res = await fetch(`${BASE_URL}/expenses/categories/${id}`, {
      method: "PUT", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  deleteExpenseCategory: async (id) => {
    const res = await fetch(`${BASE_URL}/expenses/categories/${id}`, {
      method: "DELETE", headers: headers(),
    });
    return res.json();
  },

  // ---- EXPENSES ----
  getExpenses: async (params = {}) => {
    const q = new URLSearchParams(params).toString();
    const res = await fetch(`${BASE_URL}/expenses?${q}`, { headers: headers() });
    return res.json();
  },
  createExpense: async (data) => {
    const res = await fetch(`${BASE_URL}/expenses`, {
      method: "POST", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  updateExpense: async (id, data) => {
    const res = await fetch(`${BASE_URL}/expenses/${id}`, {
      method: "PUT", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  deleteExpense: async (id) => {
    const res = await fetch(`${BASE_URL}/expenses/${id}`, {
      method: "DELETE", headers: headers(),
    });
    return res.json();
  },

  // ---- SALESMAN ----
  getSalesmans: async () => {
    const res = await fetch(`${BASE_URL}/salesman`, { headers: headers() });
    return res.json();
  },
  createSalesman: async (data) => {
    const res = await fetch(`${BASE_URL}/salesman`, {
      method: "POST", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  updateSalesman: async (id, data) => {
    const res = await fetch(`${BASE_URL}/salesman/${id}`, {
      method: "PUT", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  deleteSalesman: async (id) => {
    const res = await fetch(`${BASE_URL}/salesman/${id}`, {
      method: "DELETE", headers: headers(),
    });
    return res.json();
  },
  getSalesmanBookings: async (salesmanId) => {
    const url = salesmanId
      ? `${BASE_URL}/salesman/${salesmanId}/bookings`
      : `${BASE_URL}/salesman/bookings/all`;
    const res = await fetch(url, { headers: headers() });
    return res.json();
  },
  createSalesmanBooking: async (salesmanId, data) => {
    const res = await fetch(`${BASE_URL}/salesman/${salesmanId}/bookings`, {
      method: "POST", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  updateBookingStatus: async (id, status) => {
    const res = await fetch(`${BASE_URL}/salesman/bookings/${id}/status`, {
      method: "PUT", headers: headers(), body: JSON.stringify({ status }),
    });
    return res.json();
  },

  // ---- CALL LOGS ----
  getCallLogs: async (params = {}) => {
    const q = new URLSearchParams(params).toString();
    const res = await fetch(`${BASE_URL}/calls?${q}`, { headers: headers() });
    return res.json();
  },
  createCallLog: async (data) => {
    const res = await fetch(`${BASE_URL}/calls`, {
      method: "POST", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },

  // ---- CAMPAIGNS ----
  getCampaigns: async () => {
    const [wa, em] = await Promise.all([
      fetch(`${BASE_URL}/whatsapp/campaigns`, { headers: headers() }).then(r => r.json()),
      fetch(`${BASE_URL}/email/campaigns`, { headers: headers() }).then(r => r.json()),
    ]);
    return { whatsapp: wa, email: em };
  },

  // ---- WHATSAPP ----
  sendWhatsApp: async (data) => {
    const res = await fetch(`${BASE_URL}/whatsapp/send`, {
      method: "POST", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  getWhatsAppMessages: async (leadId) => {
    const res = await fetch(`${BASE_URL}/whatsapp/messages/${leadId}`, { headers: headers() });
    return res.json();
  },

  // ---- EMAIL ----
  sendEmail: async (data) => {
    const res = await fetch(`${BASE_URL}/email/send`, {
      method: "POST", headers: headers(), body: JSON.stringify(data),
    });
    return res.json();
  },
  getEmailLogs: async (leadId) => {
    const res = await fetch(`${BASE_URL}/email/logs/${leadId}`, { headers: headers() });
    return res.json();
  },

  // ---- AI ----
  getAIRecommendation: async (leadId) => {
    const res = await fetch(`${BASE_URL}/ai/recommend/${leadId}`, {
      method: "POST", headers: headers(),
    });
    return res.json();
  },
  suggestWhatsApp: async (leadId) => {
    const res = await fetch(`${BASE_URL}/ai/whatsapp-message/${leadId}`, {
      method: "POST", headers: headers(),
    });
    return res.json();
  },
  suggestEmail: async (leadId) => {
    const res = await fetch(`${BASE_URL}/ai/email/${leadId}`, {
      method: "POST", headers: headers(),
    });
    return res.json();
  },
  predictConversion: async (leadId) => {
    const res = await fetch(`${BASE_URL}/ai/predict/${leadId}`, { headers: headers() });
    return res.json();
  },
};

export default api;
