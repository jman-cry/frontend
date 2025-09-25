import api from "./apiConfig";

export const studentApi = {
  // Dashboard
  getDashboard: async () => {
    const response = await api.get("/student/dashboard");
    return response.data;
  },

  // Projects
  browseProjects: async (params = {}) => {
    const response = await api.get("/student/projects", { params });
    return response.data;
  },

  getProjectDetails: async (projectId) => {
    const response = await api.get(`/student/projects/${projectId}`);
    return response.data;
  },

  purchaseProject: async (projectId, paymentMethod = "card") => {
    const response = await api.post(`/student/projects/${projectId}/purchase`, {
      paymentMethod,
    });
    return response.data;
  },

  rateProject: async (projectId, score, review) => {
    const response = await api.post(`/student/projects/${projectId}/rate`, {
      score,
      review,
    });
    return response.data;
  },


  // Teachers
  getAvailableTeachers: async () => {
    const response = await api.get("/student/teachers/available");
    return response.data;
  },

  // Call Points
  getMyPoints: async () => {
    const response = await api.get("/student/points");
    return response.data;
  },

  purchaseCallPoints: async (type, points, paymentMethod = "card") => {
    console.log("API: Purchasing call points:", {
      type,
      points,
      paymentMethod,
    });

    if (!type || !points) {
      throw new Error("Type and points are required");
    }

    if (!["one_to_one_points", "group_points"].includes(type)) {
      throw new Error("Invalid points type");
    }

    if (points < 1 || points > 100) {
      throw new Error("Points must be between 1 and 100");
    }

    const response = await api.post("/student/points/purchase", {
      type,
      points,
      paymentMethod,
    });

    console.log("API: Purchase points response:", response.data);
    return response.data;
  },

  // Video Calls
  getMyCalls: async (params = {}) => {
    const response = await api.get("/student/calls", { params });
    return response.data;
  },

  scheduleOneToOneCall: async (callData) => {
    const response = await api.post("/student/calls/one-to-one", callData);
    return response.data;
  },

  scheduleGroupCall: async (callData) => {
    console.log("API: Scheduling group call with data:", callData);
    
    // Validate that students array exists and is not empty for group calls
    if (!callData.students || callData.students.length === 0) {
      throw new Error("At least one friend must be invited for group calls");
    }
    
    const response = await api.post("/student/calls/group", callData);
    console.log("API: Group call scheduled successfully:", response.data);
    return response.data;
  },

  // Friends
  getFriends: async () => {
    const response = await api.get("/student/friends");
    return response.data;
  },

  getFriendRequests: async () => {
    const response = await api.get("/student/friend-requests");
    return response.data;
  },

  sendFriendRequest: async (userId) => {
    const response = await api.post("/student/friend-requests/send", {
      userId,
    });
    return response.data;
  },

  respondToFriendRequest: async (requestId, status) => {
    const response = await api.post("/student/friend-requests/respond", {
      requestId,
      status,
    });
    return response.data;
  },

  searchUserByEmail: async (email) => {
    const response = await api.get("/student/users/search", {
      params: { email },
    });
    return response.data;
  },

  // Remove friend
  removeFriend: async (friendId) => {
    const response = await api.delete(`/student/friends/${friendId}`);
    return response.data;
  },
};
