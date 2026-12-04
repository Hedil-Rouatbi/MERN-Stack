import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

export default function ArticleCreate() {
  const [titre, setTitre] = useState('');
  const [categorie, setCategorie] = useState('Architecture');
  const [contenu, setContenu] = useState('');
  const [erreur, setErreur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [loadingAI, setLoadingAI] = useState(false); // SEANCE 9 : generation Gemini en cours
  const [ton, setTon] = useState('academique');      // DEFI 1 : ton du brouillon
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault(); // Empeche le rechargement HTML du formulaire
    if (!titre.trim() || !contenu.trim()) {
      setErreur('Veuillez remplir le titre et le contenu.');
      return;
    }

    setErreur('');
    setEnvoi(true);
    try {
      // 1. Envoie le nouvel article au serveur Express via POST
      await api.post('/articles', { titre: titre.trim(), categorie, contenu: contenu.trim() });
      // 2. Redirige instantanement vers la liste (qui rechargera les articles via GET)
      navigate('/articles');
    } catch (err) {
      setErreur(err.response?.data?.message || 'Impossible de contacter le serveur Express (port 5000).');
      setEnvoi(false);
    }
  };

  // SEANCE 9 : demander a Gemini un brouillon a partir du titre (+ DEFI 1 : le ton)
  const handleGenererIA = async () => {
    if (!titre.trim()) return setErreur('Saisissez d abord un titre.');
    try {
      setErreur('');
      setLoadingAI(true);
      // L'intercepteur Axios (Seance 8) lit store.getState().auth.token automatiquement !
      const res = await api.post('/ai/draft', { titre, ton });
      setContenu(res.data.brouillon);
    } catch (err) {
      setErreur(err.response?.data?.message || 'Erreur assistant Gemini.');
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <div style={{ maxWidth: '580px', margin: '0 auto', background: 'white', padding: '26px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '16px' }}>Publier un Nouvel Article</h2>
      {erreur && <p style={{ background: '#fef2f2', color: '#b91c1c', padding: '10px', borderRadius: '6px', marginBottom: '12px' }}>{erreur}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div>
          <label style={{ display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '4px' }}>Titre</label>
          <input type="text" value={titre} onChange={(e) => setTitre(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
        </div>
        <div>
          <label style={{ display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '4px' }}>Categorie</label>
          <select value={categorie} onChange={(e) => setCategorie(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
            <option value="Architecture">Architecture</option>
            <option value="Front-End">Front-End</option>
            <option value="Back-End">Back-End</option>
            <option value="Cybersecurite">Cybersecurite</option>
          </select>
        </div>

        {/* DEFI 1 : choix du ton du brouillon */}
        <div>
          <label style={{ display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '4px' }}>Ton du brouillon</label>
          <select value={ton} onChange={(e) => setTon(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }}>
            <option value="academique">Académique</option>
            <option value="vulgarisation">Vulgarisation</option>
            <option value="synthetique">Synthétique</option>
          </select>
        </div>

        {/* SEANCE 9 : bouton Gemini (type="button" pour ne PAS envoyer le formulaire) */}
        <button
          type="button"
          onClick={handleGenererIA}
          disabled={loadingAI}
          style={{ background: '#7c3aed', color: 'white', border: 'none', padding: '10px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
        >
          {loadingAI ? 'Generation Gemini...' : 'Generer brouillon (Gemini)'}
        </button>

        <div>
          <label style={{ display: 'block', fontWeight: 'bold', fontSize: '0.85rem', marginBottom: '4px' }}>Contenu</label>
          <textarea rows="4" value={contenu} onChange={(e) => setContenu(e.target.value)} style={{ width: '100%', padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1' }} />
        </div>
        <button type="submit" className="btn-primary" disabled={envoi}>
          {envoi ? 'Enregistrement...' : 'Enregistrer sur Express'}
        </button>
      </form>
    </div>
  );
}