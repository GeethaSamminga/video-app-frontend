import axios from 'axios';

const api = axios.create({
  baseURL: 'https://video-app-backend-ejsc.onrender.com/api',
});

// Before every request, read the token from localStorage and attach it
// This runs fresh each time so it always picks up the latest token after login
api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  if (user?.token) config.headers.Authorization = `Bearer ${user.token}`;
  return config;
});

export default api;
