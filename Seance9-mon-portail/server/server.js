import 'dotenv/config'; // Ligne 1 : charge GEMINI_API_KEY depuis .env
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';                                 // ★ SEANCE 9 : pour /api/health
import authRoutes from './routes/authRoutes.js';                 // ★ SEANCE 8
import aiRoutes from './routes/aiRoutes.js';                     // ★ SEANCE 9 : routeur IA
import { protect } from './middleware/authMiddleware.js';        // ★ SEANCE 8

const app = express();
app.set('trust proxy', 1);                                       // DEFI 2 : vraie IP des visiteurs derriere le proxy Render
const PORT = process.env.PORT || 5000;                           // ★ SEANCE 9 : port donne par Render

// ★ SEANCE 9 : connexion MongoDB Atlas seulement si MONGO_URI existe (sinon : mode memoire)
if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('[MongoDB] Connecte a Atlas'))
    .catch((err) => console.error('[MongoDB] Erreur de connexion :', err.message));
}

// 1. CORS dynamique : autorise localhost en dev + l'URL Vercel en production
const allowedOrigins = (process.env.CORS_ORIGINS || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim());

app.use(cors({
  origin: (origin, cb) => {
    if (!origin || allowedOrigins.includes(origin)) return cb(null, true);
    cb(new Error('Origine bloquee par CORS_ORIGINS'));
  }
}));

// 2. Parser automatiquement le corps JSON des requetes POST
app.use(express.json());

// 3. Sonde de disponibilite verifiee par Render a chaque deploiement
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    database: process.env.MONGO_URI
      ? (mongoose.connection.readyState === 1 ? 'connected' : 'connecting')
      : 'memory-demo',
    uptimeSeconds: Math.floor(process.uptime())
  });
});

// 4. Routes d'authentification -> POST /api/auth/login        // ★ SEANCE 8
app.use('/api/auth', authRoutes);

// 5. Routes IA -> POST /api/ai/draft et /api/ai/summarize     // ★ SEANCE 9
app.use('/api/ai', aiRoutes);

// Base d'articles initiale (simulant la collection MongoDB)
let articles = [
  {
    id: 1,
    titre: "L'essor du MERN Stack en 2026",
    auteur: 'Dr. Gueddes',
    categorie: 'Architecture',
    contenu: 'Le couplage de Node.js, Express, MongoDB et React permet de construire des applications Single-Page reactives et modulaires.'
  },
  {
    id: 2,
    titre: 'Securite Stateless avec JWT',
    auteur: 'Ing. Slim',
    categorie: 'Cybersecurite',
    contenu: 'Les jetons signes cryptographiquement remplacent les sessions serveur en memoire et facilitent la montee en charge.'
  },
  {
    id: 3,
    titre: 'Flux Unidirectionnel Redux Toolkit',
    auteur: 'Dr. Gueddes',
    categorie: 'Front-End',
    contenu: 'Utilisation conjointe de createSlice et Immer pour garantir des mises a jour d etat predictibles et tracables.'
  },
  {
    id: 4,
    titre: 'Communication Asynchrone avec Axios',
    auteur: 'Dr. Gueddes',
    categorie: 'Back-End',
    contenu: 'Une instance Axios centralisee simplifie les appels HTTP GET, POST et DELETE entre React Router et Express.'
  }
];

// GET /api/articles : public
app.get('/api/articles', (req, res) => {
  res.status(200).json(articles);
});

// GET /api/articles/:id : public
app.get('/api/articles/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const article = articles.find((a) => a.id === id);
  if (!article) {
    return res.status(404).json({ message: 'Article introuvable sur le serveur.' });
  }
  res.status(200).json(article);
});

// POST /api/articles : PRIVE, il faut un jeton                // ★ SEANCE 8 : protect
app.post('/api/articles', protect, (req, res) => {
  const { titre, categorie, contenu } = req.body;
  if (!titre || !contenu) {
    return res.status(400).json({ message: 'Le titre et le contenu sont obligatoires.' });
  }
  const nouvelArticle = {
    id: Date.now(),
    titre,
    categorie: categorie || 'Architecture',
    auteur: req.user.name,                                     // ★ SEANCE 8 : nom lu dans le jeton
    contenu
  };
  articles = [nouvelArticle, ...articles];
  res.status(201).json(nouvelArticle);
});

// DELETE /api/articles/:id : PRIVE, il faut un jeton          // ★ SEANCE 8 : protect
app.delete('/api/articles/:id', protect, (req, res) => {
  const id = parseInt(req.params.id, 10);
  articles = articles.filter((a) => a.id !== id);
  res.status(200).json({ message: 'Article supprime avec succes.', id });
});

app.listen(PORT, () => {
  console.log(`[API Express + JWT + IA] Serveur actif sur http://localhost:${PORT}/api/articles`);
});

// Rappel : toujours vérifier que ".env" et "node_modules/" figurent dans .gitignore !
