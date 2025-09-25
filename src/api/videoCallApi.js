import api from './apiConfig';

export const videoCallApi = {
  // Get call details
  getCallDetails: async (callId) => {
    const response = await api.get(`/video-calls/${callId}`);
    return response.data;
  },

  // Start call (teacher only)
  startCall: async (callId) => {
    const response = await api.post(`/video-calls/${callId}/start`);
    return response.data;
  },

  // End call (teacher only)
  endCall: async (callId) => {
    const response = await api.post(`/video-calls/${callId}/end`);
    return response.data;
  },

  // Join call (student)
  joinCall: async (callId) => {
    const response = await api.post(`/video-calls/${callId}/join`);
    return response.data;
  },

  // Leave call (student)
  leaveCall: async (callId) => {
    const response = await api.post(`/video-calls/${callId}/leave`);
    return response.data;
  },


  // Add feedback
  addFeedback: async (callId, rating, comment) => {
    const response = await api.post(`/video-calls/${callId}/feedback`, {
      rating,
      comment,
    });
    return response.data;
  },
};