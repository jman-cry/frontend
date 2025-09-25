import api from './apiConfig';

export const courseApi = {
  // Get all courses
  getAllCourses: async (params = {}) => {
    const response = await api.get('/courses', { params });
    return response.data;
  },

  // Get course by ID
  getCourseById: async (courseId) => {
    const response = await api.get(`/courses/${courseId}`);
    return response.data;
  },

  // Create course (Teacher)
  createCourse: async (courseData) => {
    const formData = new FormData();
    
    Object.keys(courseData).forEach(key => {
      if (key === 'tags') {
        formData.append(key, JSON.stringify(courseData[key]));
      } else if (courseData[key] !== null && courseData[key] !== undefined) {
        formData.append(key, courseData[key]);
      }
    });

    const response = await api.post('/courses', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Update course (Teacher)
  updateCourse: async (courseId, courseData) => {
    const formData = new FormData();
    
    Object.keys(courseData).forEach(key => {
      if (key === 'tags') {
        formData.append(key, JSON.stringify(courseData[key]));
      } else if (courseData[key] !== null && courseData[key] !== undefined) {
        formData.append(key, courseData[key]);
      }
    });

    const response = await api.put(`/courses/${courseId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Delete course (Teacher)
  deleteCourse: async (courseId) => {
    const response = await api.delete(`/courses/${courseId}`);
    return response.data;
  },

  // Get teacher's courses
  getTeacherCourses: async (params = {}) => {
    const response = await api.get('/courses/teacher/my-courses', { params });
    return response.data;
  },

  // Add session to course
  addSession: async (courseId, sessionData) => {
    const response = await api.post(`/courses/${courseId}/sessions`, sessionData);
    return response.data;
  },

  // Update session
  updateSession: async (courseId, sessionId, sessionData) => {
    const response = await api.put(`/courses/${courseId}/sessions/${sessionId}`, sessionData);
    return response.data;
  },

  // Delete session
  deleteSession: async (courseId, sessionId) => {
    const response = await api.delete(`/courses/${courseId}/sessions/${sessionId}`);
    return response.data;
  },

  // Enroll in session
  enrollInSession: async (courseId, sessionId) => {
    const response = await api.post(`/courses/${courseId}/sessions/${sessionId}/enroll`);
    return response.data;
  },

  // Get student's enrolled sessions
  getStudentSessions: async () => {
    const response = await api.get('/courses/student/my-sessions');
    return response.data;
  },

  // Start session (Teacher)
  startSession: async (courseId, sessionId) => {
    const response = await api.post(`/courses/${courseId}/sessions/${sessionId}/start`);
    return response.data;
  },

  // End session (Teacher)
  endSession: async (courseId, sessionId) => {
    const response = await api.post(`/courses/${courseId}/sessions/${sessionId}/end`);
    return response.data;
  },

  // Join session (Student)
  joinSession: async (courseId, sessionId) => {
    const response = await api.post(`/courses/${courseId}/sessions/${sessionId}/join`);
    return response.data;
  },

  // Leave session (Student)
  leaveSession: async (courseId, sessionId) => {
    const response = await api.post(`/courses/${courseId}/sessions/${sessionId}/leave`);
    return response.data;
  },

  // Submit session feedback
  submitSessionFeedback: async (courseId, sessionId, rating, comment) => {
    const response = await api.post(`/courses/${courseId}/sessions/${sessionId}/feedback`, {
      rating,
      comment
    });
    return response.data;
  },

  // Submit course rating
  rateCourse: async (courseId, rating, comment) => {
    const response = await api.post(`/courses/${courseId}/rate`, {
      rating,
      comment
    });
    return response.data;
  }
};