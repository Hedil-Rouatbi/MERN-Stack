import express from 'express';
import rateLimit from 'express-rate-limit';                          // DEFI 2
import { protect } from '../middleware/authMiddleware.js';
import { genererBrouillon, resumerArticle } from '../services/geminiService.js';

const router = express.Router();

// DEFI 2 :: 10 requetes par minute et par adresse IP pour proteger le quota Gemini
const limiteurIA = rateLimit({
  windowMs: 60 * 1000,      // fenetre de 1 minute
  limit: 10,                // 10 requetes maximum
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Trop de demandes a Gemini : reessayez dans une minute.' }
});

// 1. POST /api/ai/draft (limitee + protegee par le middleware JWT protect de la Seance 8)
router.post('/draft', limiteurIA, protect, async (req, res) => {    // DEFI 2 : limiteurIA
  const { titre, ton } = req.body;                                    // DEFI 1 : on recoit le ton
  if (typeof titre !== 'string' || titre.trim().length < 3) {
    return res.status(400).json({ message: 'Titre requis (3 caracteres min).' });
  }

  try {
    const brouillon = await genererBrouillon(titre.trim(), ton);     // DEFI 1 : on transmet le ton
    res.status(200).json({ brouillon });
  } catch (err) {
    console.error(err);
    res.status(502).json({ message: 'Erreur lors de la generation Gemini.' });
  }
});

// 2. POST /api/ai/summarize (synthese JSON en 3 points cles pour ArticleDetail.jsx)
router.post('/summarize', async (req, res) => {
  const { titre, contenu } = req.body;
  if (typeof contenu !== 'string' || contenu.trim().length < 30) {
    return res.status(400).json({ message: 'Contenu trop court pour un resume.' });
  }

  try {
    const synthese = await resumerArticle(titre || 'Article MERN', contenu.trim());
    res.status(200).json(synthese);
  } catch (err) {
    console.error(err);
    res.status(502).json({ message: 'Erreur lors de la synthese Gemini.' });
  }
});

export default router;