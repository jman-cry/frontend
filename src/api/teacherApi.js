import api from './apiConfig';

export const teacherApi = {
  // Dashboard
  getDashboard: async () => {
    const response = await api.get('/teacher/dashboard');
    return response.data;
  },

  // Projects
  getMyProjects: async (params = {}) => {
    const response = await api.get('/teacher/projects', { params });
    return response.data;
  },

  getProjectById: async (projectId) => {
    const response = await api.get(`/teacher/projects/${projectId}`);
    return response.data;
  },

  createProject: async (projectData) => {
    const formData = new FormData();
    
    Object.keys(projectData).forEach(key => {
      if (key === 'tags' || key === 'prerequisites' || key === 'learningOutcomes') {
        formData.append(key, JSON.stringify(projectData[key]));
      } else if (projectData[key] !== null && projectData[key] !== undefined) {
        formData.append(key, projectData[key]);
      }
    });

    const response = await api.post('/teacher/projects', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  updateProject: async (projectId, projectData) => {
    const response = await api.put(`/teacher/projects/${projectId}`, projectData);
    return response.data;
  },

  deleteProject: async (projectId) => {
    const response = await api.delete(`/teacher/projects/${projectId}`);
    return response.data;
  },

  // Project Sections
  addProjectSection: async (projectId, sectionData) => {
    const formData = new FormData();
    
    Object.keys(sectionData).forEach(key => {
      if (sectionData[key] !== null && sectionData[key] !== undefined) {
        formData.append(key, sectionData[key]);
      }
    });

    const response = await api.post(`/teacher/projects/${projectId}/sections`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  updateProjectSection: async (projectId, sectionId, sectionData) => {
    const formData = new FormData();
    
    Object.keys(sectionData).forEach(key => {
      if (sectionData[key] !== null && sectionData[key] !== undefined) {
        formData.append(key, sectionData[key]);
      }
    });

    const response = await api.put(
      `/teacher/projects/${projectId}/sections/${sectionId}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  },

  deleteProjectSection: async (projectId, sectionId) => {
    const response = await api.delete(
      `/teacher/projects/${projectId}/sections/${sectionId}`
    );
    return response.data;
  },

  // Video Calls
  getIncomingCalls: async (params = {}) => {
    const response = await api.get('/teacher/calls/incoming', { params });
    return response.data;
  },

  getMyCallHistory: async (params = {}) => {
    const response = await api.get('/teacher/calls/history', { params });
    return response.data;
  },

  respondToCall: async (callId, status, notes) => {
    const response = await api.put(`/teacher/calls/${callId}/respond`, {
      status,
      notes,
    });
    return response.data;
  },

  // Earnings
  getEarnings: async () => {
    const response = await api.get('/teacher/earnings');
    return response.data;
  },

  requestPayout: async (amount, payoutDetails) => {
    const response = await api.post('/teacher/payout', {
      amount,
      payoutDetails,
    });
    return response.data;
  },
};