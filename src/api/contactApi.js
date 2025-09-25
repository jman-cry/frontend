import api from "./apiConfig";

export const contactApi = {
  // Submit contact form
  submitContactForm: async (contactData) => {
    const response = await api.post("/contact", contactData);
    return response.data;
  },

  // Admin routes for managing contact messages
  getAllMessages: async (params = {}) => {
    const response = await api.get("/contact/messages", { params });
    return response.data;
  },

  getMessageById: async (messageId) => {
    const response = await api.get(`/contact/messages/${messageId}`);
    return response.data;
  },

  respondToMessage: async (messageId, response) => {
    const responseData = await api.post(
      `/contact/messages/${messageId}/respond`,
      {
        response,
      }
    );
    return responseData.data;
  },

  updateMessageStatus: async (messageId, status) => {
    const response = await api.put(`/contact/messages/${messageId}/status`, {
      status,
    });
    return response.data;
  },

  deleteMessage: async (messageId) => {
    const response = await api.delete(`/contact/messages/${messageId}`);
    return response.data;
  },
};
