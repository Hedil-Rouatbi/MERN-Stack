import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../middleware/authMiddleware.js';

const router = express.Router();

// Utilisateurs en memoire (le premier compte du TP)
const users = [{
  id: 'u1',
  name: 'Etudiant Polytech',
  email: 'etudiant@polytecsousse.tn',
  passwordHash: bcrypt.hashSync('mern2026', 10),
  role: 'author'
}];

// SEANCE 8 - DEFI 3 : POST /api/auth/register -> creer un nouveau compte
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  // 1. Verifier les champs
  if (!name || !email || !password || password.length < 6) {
    return res.status(400).json({ message: 'Nom, email et mot de passe (6 caracteres min.) obligatoires.' });
  }
  // 2. Refuser un email deja utilise
  if (users.find((u) => u.email === email)) {
    return res.status(409).json({ message: 'Cet email est deja utilise.' });
  }
  // 3. Hacher le mot de passe avec bcrypt (jamais en clair)
  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = { id: 'u' + (users.length + 1), name, email, passwordHash, role: 'author' };
  users.push(newUser);

  res.status(201).json({ message: 'Compte cree avec succes.', user: { id: newUser.id, name, email } });
});

// POST /api/auth/login (inchange)
router.post('/login', async (req, res) => {
  const user = users.find((u) => u.email === req.body.email);
  if (!user || !(await bcrypt.compare(req.body.password, user.passwordHash)))
    return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });

  const token = jwt.sign({ id: user.id, name: user.name, role: user.role }, JWT_SECRET, { expiresIn: '2h' });
  res.status(200).json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

export default router;