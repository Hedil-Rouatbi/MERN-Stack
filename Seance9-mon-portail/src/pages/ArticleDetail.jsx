import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../services/api';

export default function ArticleDetail() {
  const { id } = useParams();          // lit l'id dans l'URL (/articles/2 -> "2")
  const navigate = useNavigate();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  // SEANCE 9 : synthese Gemini
  const [synthese, setSynthese] = useState(null);
  const [loadingAI, setLoadingAI] = useState(false);

  useEffect(() => {
    async function fetchOne() {
      try {
        const res = await api.get(`/articles/${id}`);
        setArticle(res.data);
      } catch {
        setArticle(null);
      } finally {
        setLoading(false);
      }
    }
    fetchOne();
  }, [id]);

  // DÉFI 1 : supprimer l'article puis revenir à la liste
  const handleDelete = async () => {
    await api.delete(`/articles/${id}`);   // DELETE /api/articles/:id
    navigate('/articles');                  // redirection sans rechargement
  };

  // SEANCE 9 : demander a Gemini un resume en 3 points cles
  const handleResumer = async () => {
    try {
      setLoadingAI(true);
      const res = await api.post('/ai/summarize', { titre: article.titre, contenu: article.contenu });
      setSynthese(res.data); // { points: [string, string, string], tempsLecture: number }
    } finally {
      setLoadingAI(false);
    }
  };

  if (loading) return <p>Chargement...</p>;
  if (!article) return <p>Article introuvable.</p>;

  return (
    <article style={{ background: 'white', padding: '24px', borderRadius: '12px' }}>
      <span className="badge">{article.categorie}</span>
      <h1>{article.titre}</h1>
      <p>{article.contenu}</p>

      {/* SEANCE 9 : bouton et panneau de synthese Gemini */}
      <button type="button" onClick={handleResumer} disabled={loadingAI}>
        {loadingAI ? 'Analyse en cours...' : 'Resumer en 3 points cles'}
      </button>
      {synthese && (
        <ul>{synthese.points.map((pt, i) => <li key={i}>{pt}</li>)}</ul>
      )}

      <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
        <Link to="/articles">&larr; Retour à la liste</Link>
        {/* DÉFI 1 */}
        <button
          onClick={handleDelete}
          style={{ background: '#dc2626', color: 'white', border: 'none', padding: '8px 14px', borderRadius: '6px', cursor: 'pointer' }}
        >
          Supprimer
        </button>
      </div>
    </article>
  );
}