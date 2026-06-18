import axios from 'axios';

// In dev: VITE_API_URL=http://localhost:5000 (set in .env.development)
// In production (Cloud Run): empty string → uses relative paths (same origin)
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
});

export default api;
