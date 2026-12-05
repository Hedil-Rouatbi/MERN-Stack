import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [erreur, setErreur] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setErreur('');
      await api.post('/auth/register', { name, email, password });   // POST /api/auth/register
      navigate('/login');                                              // puis on se connecte
    } catch (err) {
      setErreur(err.response?.data?.message || 'Inscription impossible.');
    }
  };

  return (
    <div style={{ background: 'white', padding: '24px', borderRadius: '12px', maxWidth: '420px', margin: '0 auto' }}>
      <h1>Créer un compte</h1>
      {erreur && <p style={{ color: '#dc2626' }}>{erreur}</p>}
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <input placeholder="Nom" value={name} onChange={(e) => setName(e.target.value)} />
        <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" placeholder="Mot de passe (6 caractères min.)" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit">S'inscrire</button>
      </form>
      <p>Déjà un compte ? <Link to="/login">Se connecter</Link></p>
    </div>
  );
}