import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
});

// Automatically inject JWT token into requests
API.interceptors.request.use((config) => {
  const storedUser = localStorage.getItem('studyMateUser');
  if (storedUser) {
    const { token } = JSON.parse(storedUser);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Authentication APIs
export const authAPI = {
  login: (data) => API.post('/auth/login', data),
  register: (data) => API.post('/auth/register', data),
  getProfile: () => API.get('/auth/profile'),
  updateSettings: (data) => API.put('/auth/settings', data),
};

// Notes APIs
export const notesAPI = {
  upload: (formData) => API.post('/notes/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getAll: () => API.get('/notes'),
  getDetails: (id) => API.get(`/notes/${id}`),
  delete: (id) => API.delete(`/notes/${id}`),
};

// Summaries APIs
export const summariesAPI = {
  generate: (noteId) => API.post('/summaries/generate', { noteId }),
  getByNote: (noteId) => API.get(`/summaries/note/${noteId}`),
};

// Quizzes APIs
export const quizzesAPI = {
  generate: (noteId, numQuestions = 5) => API.post('/quizzes/generate', { noteId, numQuestions }),
  submit: (quizId, answers) => API.post('/quizzes/submit', { quizId, answers }),
  getHistory: () => API.get('/quizzes/history'),
  getResults: (id) => API.get(`/quizzes/results/${id}`),
};

// Chat APIs
export const chatAPI = {
  ask: (noteId, question, chatSessionId = null) => API.post('/chat/ask', { noteId, question, chatSessionId }),
  getSessions: () => API.get('/chat/sessions'),
  getSessionDetails: (id) => API.get(`/chat/sessions/${id}`),
};

// Study Plan APIs
export const studyPlanAPI = {
  create: (data) => API.post('/study-plans', data),
  getAll: () => API.get('/study-plans'),
  addTask: (planId, data) => API.post(`/study-plans/${planId}/tasks`, data),
  toggleTask: (planId, taskId) => API.put(`/study-plans/${planId}/tasks/${taskId}/toggle`),
  logHours: (planId, taskId, hours) => API.put(`/study-plans/${planId}/tasks/${taskId}/hours`, { hours }),
  delete: (id) => API.delete(`/study-plans/${id}`),
};

// Analytics APIs
export const analyticsAPI = {
  getSummary: () => API.get('/analytics'),
};

// Admin APIs
export const adminAPI = {
  getUsers: () => API.get('/admin/users'),
  deleteUser: (id) => API.delete(`/admin/users/${id}`),
  getAllNotes: () => API.get('/admin/notes'),
  getStats: () => API.get('/admin/stats'),
};

export default API;
