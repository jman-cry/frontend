import api from "./apiConfig";

export const adminApi = {
  // Dashboard
  getDashboardStats: async () => {
    const response = await api.get("/admin/dashboard");
    return response.data;
  },

  // User Management
  getAllUsers: async (params = {}) => {
    const response = await api.get("/admin/users", { params });
    return response.data;
  },

  getUserById: async (userId) => {
    const response = await api.get(`/admin/users/${userId}`);
    return response.data;
  },

  createUser: async (userData) => {
    const response = await api.post("/admin/users", userData);
    return response.data;
  },

  updateUser: async (userId, userData) => {
    const response = await api.put(`/admin/users/${userId}`, userData);
    return response.data;
  },

  deleteUser: async (userId) => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  },

  // Bulk operations
  bulkUpdateUsers: async (userIds, updateData) => {
    const response = await api.put("/admin/users/bulk", {
      userIds,
      updateData,
    });
    return response.data;
  },

  bulkDeleteUsers: async (userIds) => {
    const response = await api.delete("/admin/users/bulk", {
      data: { userIds },
    });
    return response.data;
  },

  exportUsers: async (filters = {}) => {
    const response = await api.get("/admin/users/export", {
      params: filters,
      responseType: "blob",
    });
    return response.data;
  },

  // Project Management
  getAllProjects: async (params = {}) => {
    const response = await api.get("/admin/projects", { params });
    return response.data;
  },

  getProjectById: async (projectId) => {
    const response = await api.get(`/admin/projects/${projectId}`);
    return response.data;
  },

  createProject: async (projectData) => {
    const formData = new FormData();

    Object.keys(projectData).forEach((key) => {
      if (
        key === "tags" ||
        key === "prerequisites" ||
        key === "learningOutcomes"
      ) {
        formData.append(key, JSON.stringify(projectData[key]));
      } else if (projectData[key] !== null && projectData[key] !== undefined) {
        formData.append(key, projectData[key]);
      }
    });

    const response = await api.post("/admin/projects", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  },

  updateProject: async (projectId, projectData) => {
    const response = await api.put(`/admin/projects/${projectId}`, projectData);
    return response.data;
  },

  deleteProject: async (projectId) => {
    const response = await api.delete(`/admin/projects/${projectId}`);
    return response.data;
  },

  approveProject: async (projectId) => {
    const response = await api.put(`/admin/projects/${projectId}/approve`);
    return response.data;
  },

  // Project Sections
  addProjectSection: async (projectId, sectionData) => {
    const formData = new FormData();

    Object.keys(sectionData).forEach((key) => {
      if (sectionData[key] !== null && sectionData[key] !== undefined) {
        formData.append(key, sectionData[key]);
      }
    });

    const response = await api.post(
      `/admin/projects/${projectId}/sections`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    return response.data;
  },

  updateProjectSection: async (projectId, sectionId, sectionData) => {
    const response = await api.put(
      `/admin/projects/${projectId}/sections/${sectionId}`,
      sectionData
    );
    return response.data;
  },

  deleteProjectSection: async (projectId, sectionId) => {
    const response = await api.delete(
      `/admin/projects/${projectId}/sections/${sectionId}`
    );
    return response.data;
  },


  // Payment Management
  getPaymentHistory: async (params = {}) => {
    const response = await api.get("/admin/payments", { params });
    return response.data;
  },

  getPaymentById: async (paymentId) => {
    const response = await api.get(`/admin/payments/${paymentId}`);
    return response.data;
  },

  // Course Management
  getAllCourses: async (params = {}) => {
    const response = await api.get("/admin/courses", { params });
    return response.data;
  },

  getCourseById: async (courseId) => {
    const response = await api.get(`/admin/courses/${courseId}`);
    return response.data;
  },

  approveCourse: async (courseId) => {
    const response = await api.put(`/admin/courses/${courseId}/approve`);
    return response.data;
  },

  rejectCourse: async (courseId, reason) => {
    const response = await api.put(`/admin/courses/${courseId}/reject`, { reason });
    return response.data;
  },

  deleteCourse: async (courseId) => {
    const response = await api.delete(`/admin/courses/${courseId}`);
    return response.data;
  },
};
