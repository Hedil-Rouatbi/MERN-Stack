import React from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div style={{ textAlign: 'center', padding: '40px' }}>
      <h2>404 – Page introuvable</h2>
      <p>Cette adresse n'existe pas.</p>

      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', marginTop: '16px' }}>
        {/* DÉFI 3 : revenir à la page précédente */}
        <button
          onClick={() => navigate(-1)}
          style={{ padding: '8px 14px', borderRadius: '6px', border: '1px solid #1e3a8a', background: 'white', color: '#1e3a8a', cursor: 'pointer' }}
        >
          &larr; Retour
        </button>
        <Link to="/">Accueil</Link>
      </div>
    </div>
  );
}