import axios from 'axios';
import { store } from '../redux/store';
import { logout } from '../redux/authSlice';   // SEANCE 8 - DEFI 2

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
});

// Intercepteur de REQUETE : ajoute le jeton avant chaque requete
api.interceptors.request.use((config) => {
  const token = store.getState().auth.token || localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// SEANCE 8 - DEFI 2 : intercepteur de REPONSE
// Si le serveur repond 401 (jeton manquant, faux ou expire) -> deconnexion automatique
api.interceptors.response.use(
  (response) => response,               // reponse OK : on la laisse passer
  (error) => {
    const estLogin = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !estLogin) {
      store.dispatch(logout());          // vide state.auth et le localStorage
      window.location.href = '/login';   // redirection vers la page de connexion
    }
    return Promise.reject(error);        // on transmet quand meme l'erreur
  }
);

export default api;