import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';
export const api = axios.create({
  baseURL: API_BASE
});

// Attach auth cookie if payload uses cookies; for simplicity, we rely on cookie session after login
api.defaults.withCredentials = true;
