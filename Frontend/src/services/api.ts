import axios from 'axios';
import { useAuthStore } from '../store/auth.store';

// En internet la API vive en otra dirección (VITE_API_URL).
// En la red local del restaurante se usa el puerto 3000 del mismo equipo.
const baseURL = import.meta.env.VITE_API_URL || `http://${window.location.hostname}:3000/api`;

const api = axios.create({ baseURL });

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
