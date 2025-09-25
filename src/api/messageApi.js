import api from './apiConfig';

export const messageApi = {
  // Send direct message to teacher
  sendDirectMessage: async (messageData) => {
    const response = await api.post('/messages/direct', messageData);
    return response.data;
  },

  // Get student inbox (for students to see teacher replies)
  getStudentInbox: async (params = {}) => {
    const response = await api.get('/messages/student-inbox', { params });
    return response.data;
  },

  // Get teacher's inbox (for teachers)
  getInbox: async (params = {}) => {
    const response = await api.get('/messages/inbox', { params });
    return response.data;
  },

  // Get conversation between teacher and student
  getConversation: async (userId, params = {}) => {
    const response = await api.get(`/messages/conversation/${userId}`, { params });
    return response.data;
  },

  // Reply to a message (for teachers)
  replyToMessage: async (replyData) => {
    const response = await api.post('/messages/reply', replyData);
    return response.data;
  },

  // Mark message as read
  markAsRead: async (messageId) => {
    const response = await api.put(`/messages/${messageId}/read`);
    return response.data;
  },

  // Delete message
  deleteMessage: async (messageId) => {
    const response = await api.delete(`/messages/${messageId}`);
    return response.data;
  },

  // Get unread message count
  getUnreadCount: async () => {
    const response = await api.get('/messages/unread-count');
    return response.data;
  },
};