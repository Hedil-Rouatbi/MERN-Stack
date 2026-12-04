// --- DANS src/services/api.js ---
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

export default api;

// --- FICHIER vercel.json (à créer à la racine du projet Front-End) ---
// {
//   "rewrites": [
//     { "source": "/(.*)", "destination": "/index.html" }
//   ]
// }
