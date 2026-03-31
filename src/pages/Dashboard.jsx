import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

function AssignModal({ video, onClose }) {
  const [users, setUsers] = useState([]);
  const [assigned, setAssigned] = useState((video.assignedTo || []).map(u => u._id || u));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/admin/users')
      .then(r => setUsers(r.data.filter(u => u.role === 'viewer')))
      .catch(() => {});
  }, []);

  const toggle = async (userId) => {
    setSaving(true);
    try {
      if (assigned.includes(userId)) {
        await api.delete(`/videos/${video._id}/assign/${userId}`);
        setAssigned(p => p.filter(id => id !== userId));
      } else {
        await api.post(`/videos/${video._id}/assign`, { userId });
        setAssigned(p => [...p, userId]);
      }
    } catch { alert('Failed to update assignment'); }
    setSaving(false);
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h3>Assign "{video.title}"</h3>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">
          <p style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 14 }}>
            Select viewers who can watch this video:
          </p>
          {users.length === 0 && (
            <div className="empty-state" style={{ padding: '20px 0' }}>
              <div className="icon">👤</div>
              <p>No viewer accounts found.</p>
            </div>
          )}
          {users.map(u => (
            <div key={u._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>{u.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text3)' }}>{u.email}</div>
              </div>
              <button
                className={`btn btn-sm ${assigned.includes(u._id) ? 'btn-danger' : 'btn-success'}`}
                onClick={() => toggle(u._id)}
                disabled={saving}
              >
                {assigned.includes(u._id) ? 'Remove' : 'Assign'}
              </button>
            </div>
          ))}
        </div>
        <div className="modal-footer">
          <button className="btn btn-primary btn-full" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}

const BADGE = { safe: 'badge-safe', flagged: 'badge-flagged', processing: 'badge-processing', uploading: 'badge-uploading' };

export default function Dashboard() {
  const { user } = useAuth();
  const [videos, setVideos] = useState([]);
  const [filter, setFilter] = useState({ status: '', category: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [assigningVideo, setAssigningVideo] = useState(null);

  const canManage = user?.role === 'editor' || user?.role === 'admin';

  const fetchVideos = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filter.status) params.status = filter.status;
      if (filter.category) params.category = filter.category;
      const { data } = await api.get('/videos', { params });
      setVideos(data);
    } catch { setError('Failed to load videos'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchVideos(); }, [filter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this video?')) return;
    try {
      await api.delete(`/videos/${id}`);
      setVideos(v => v.filter(x => x._id !== id));
    } catch { alert('Delete failed'); }
  };

  return (
    <div className="container">
      {assigningVideo && (
        <AssignModal video={assigningVideo} onClose={() => { setAssigningVideo(null); fetchVideos(); }} />
      )}

      <div className="page-header">
        <div>
          <h2>Video Library</h2>
          <p style={{ fontSize: 13, color: 'var(--text3)', marginTop: 3 }}>
            {user?.role === 'viewer' ? 'Videos assigned to you' : `${videos.length} video${videos.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        {canManage && (
          <Link to="/upload">
            <button className="btn btn-primary">+ Upload</button>
          </Link>
        )}
      </div>

      <div className="filter-bar">
        <select value={filter.status} onChange={e => setFilter({ ...filter, status: e.target.value })}>
          <option value="">All Status</option>
          <option value="safe">✓ Safe</option>
          <option value="flagged">⚠ Flagged</option>
          <option value="processing">⟳ Processing</option>
        </select>
        <input placeholder="Search by category..." value={filter.category}
          onChange={e => setFilter({ ...filter, category: e.target.value })} />
        {(filter.status || filter.category) && (
          <button className="btn btn-sm clear-btn"
            style={{ background: '#fee2e2', color: '#b91c1c', border: '1px solid #fecaca' }}
            onClick={() => setFilter({ status: '', category: '' })}>
            ✕ Clear
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {!loading && videos.length === 0 && (
        <div className="empty-state">
          <div className="icon">🎬</div>
          <p>{user?.role === 'viewer' ? 'No videos assigned to you yet.' : 'No videos found.'}</p>
          {canManage && <Link to="/upload"><button className="btn btn-primary">Upload a video</button></Link>}
        </div>
      )}

      <div className="video-grid">
        {videos.map(video => (
          <div className="video-card" key={video._id}>
            <div className="thumb">
              <video src={video.cloudinaryUrl} preload="metadata" />
              <div className="thumb-overlay">
                <Link to={`/video/${video._id}`}>
                  <button className="btn btn-sm" style={{ background: '#fff', color: '#4f46e5', fontWeight: 700 }}>▶ Play</button>
                </Link>
              </div>
            </div>
            <div className="info">
              <h3 title={video.title}>{video.title}</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className={`badge ${BADGE[video.status] || ''}`}>{video.status}</span>
                <span style={{ fontSize: 11, color: 'var(--text3)' }}>{video.category}</span>
              </div>
              <div className="meta">{new Date(video.createdAt).toLocaleDateString()}</div>
              <div className="actions">
                <Link to={`/video/${video._id}`}>
                  <button className="btn btn-sm" style={{ background: '#4f46e5', color: '#fff' }}>▶ Play</button>
                </Link>
                {canManage && (
                  <>
                    <button className="btn btn-sm" style={{ background: '#ecfdf5', color: '#15803d', border: '1px solid #bbf7d0' }}
                      onClick={() => setAssigningVideo(video)}>Assign</button>
                    <button className="btn btn-danger btn-sm" onClick={() => handleDelete(video._id)}>Delete</button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
