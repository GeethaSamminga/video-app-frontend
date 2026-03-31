import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const BADGE = { safe: 'badge-safe', flagged: 'badge-flagged', processing: 'badge-processing' };

export default function VideoPlayer() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [video, setVideo] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/videos/${id}`)
      .then(({ data }) => setVideo(data))
      .catch(() => setError('Video not found or access denied'));
  }, [id]);

  if (error) return (
    <div className="container" style={{ paddingTop: 32 }}>
      <div className="alert alert-error">{error}</div>
      <button className="btn btn-ghost" onClick={() => navigate(-1)}>← Back</button>
    </div>
  );

  if (!video) return (
    <div className="container" style={{ paddingTop: 32, color: 'var(--text3)' }}>Loading...</div>
  );

  return (
    <div className="container" style={{ paddingTop: 20, maxWidth: 860 }}>
      <button className="btn btn-ghost btn-sm" onClick={() => navigate(-1)} style={{ marginBottom: 14 }}>
        ← Back to Library
      </button>

      {/* Compact video player */}
      <div style={{ background: '#000', borderRadius: 'var(--radius)', overflow: 'hidden', marginBottom: 16 }}>
        <video
          controls
          style={{ width: '100%', height: 'auto', maxHeight: 320, display: 'block', objectFit: 'contain' }}
          src={video.cloudinaryUrl}
        >
          Your browser does not support the video tag.
        </video>
      </div>

      {/* Title + badge row */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>{video.title}</h2>
        <span className={`badge ${BADGE[video.status] || ''}`}>{video.status}</span>
      </div>

      {/* Info + sensitivity side by side */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 200px', gap: 14 }}>
        <div className="card" style={{ marginBottom: 0 }}>
          {video.description && (
            <p style={{ color: 'var(--text2)', fontSize: 14, marginBottom: 14 }}>{video.description}</p>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, fontSize: 13 }}>
            <div>
              <div style={{ color: 'var(--text3)', marginBottom: 2 }}>Category</div>
              <div style={{ fontWeight: 600 }}>{video.category}</div>
            </div>
            <div>
              <div style={{ color: 'var(--text3)', marginBottom: 2 }}>Uploaded</div>
              <div style={{ fontWeight: 600 }}>{new Date(video.createdAt).toLocaleDateString()}</div>
            </div>
            <div>
              <div style={{ color: 'var(--text3)', marginBottom: 2 }}>Owner</div>
              <div style={{ fontWeight: 600 }}>{video.owner?.name}</div>
            </div>
            {video.duration > 0 && (
              <div>
                <div style={{ color: 'var(--text3)', marginBottom: 2 }}>Duration</div>
                <div style={{ fontWeight: 600 }}>
                  {Math.floor(video.duration / 60)}:{String(Math.floor(video.duration % 60)).padStart(2, '0')}
                </div>
              </div>
            )}
          </div>
        </div>

        {video.status !== 'processing' && (
          <div className="card" style={{ marginBottom: 0, textAlign: 'center' }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.4px', marginBottom: 10 }}>
              Content Analysis
            </div>
            <div style={{ fontSize: 28, marginBottom: 4 }}>{video.status === 'safe' ? '✅' : '⚠️'}</div>
            <div style={{ fontWeight: 700, fontSize: 13, color: video.status === 'safe' ? 'var(--success)' : 'var(--danger)', marginBottom: 4 }}>
              {video.status?.toUpperCase()}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 12 }}>
              Score: {(video.sensitivityScore * 100).toFixed(1)}%
            </div>
            {video.sensitivityDetails && Object.entries(video.sensitivityDetails).map(([key, val]) => (
              <div key={key} style={{
                display: 'flex', justifyContent: 'space-between',
                padding: '4px 8px', borderRadius: 4, marginBottom: 4,
                background: val === 'detected' ? '#fee2e2' : '#dcfce7',
                fontSize: 12,
              }}>
                <span style={{ textTransform: 'capitalize', color: 'var(--text2)' }}>{key}</span>
                <span style={{ fontWeight: 700, color: val === 'detected' ? 'var(--danger)' : 'var(--success)' }}>{val}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
