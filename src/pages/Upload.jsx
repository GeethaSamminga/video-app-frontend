import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { io } from 'socket.io-client';

const PHASES = {
  uploading:  { pct: null, label: 'Uploading to server...' },
  sending:    { pct: 70,   label: 'Sending to cloud storage...' },
  analyzing:  { pct: 85,   label: 'Analyzing content...' },
  processing: { pct: 92,   label: 'Running sensitivity check...' },
  done:       { pct: 100,  label: 'Complete!' },
};

export default function Upload() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', description: '', category: 'general' });
  const [file, setFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [phase, setPhase] = useState('');
  const [sensitivity, setSensitivity] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const socket = io('https://video-app-backend-ejsc.onrender.com');
    socket.emit('join', user._id);
    socket.on('processing', () => setPhase('processing'));
    socket.on('processing_done', ({ status, details }) => {
      setPhase('done');
      setSensitivity({ status, details });
      setTimeout(() => navigate('/'), 3000);
    });
    return () => socket.disconnect();
  }, [user._id, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return setError('Please select a video file');
    if (user.role === 'viewer') return setError('Viewers cannot upload videos.');
    setError(''); setUploadProgress(0); setSensitivity(null); setPhase('uploading');

    const formData = new FormData();
    formData.append('video', file);
    formData.append('title', form.title);
    formData.append('description', form.description);
    formData.append('category', form.category);

    try {
      await api.post('/videos/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          const pct = Math.round((e.loaded / e.total) * 65);
          setUploadProgress(pct);
          if (pct >= 65) setPhase('sending');
        },
      });
      setPhase('analyzing');
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
      setPhase('');
    }
  };

  const barPct = phase === 'uploading' ? uploadProgress : (PHASES[phase]?.pct ?? 0);
  const isWorking = phase && phase !== 'done';
  const steps = ['Uploading', 'Cloud', 'Analyzing', 'Done'];
  const stepPcts = [65, 70, 92, 100];

  return (
    <div className="container-sm" style={{ paddingTop: 36 }}>
      <div className="card">
        <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Upload Video</h2>
        <p style={{ fontSize: 13, color: 'var(--text3)', marginBottom: 20 }}>mp4, mov, avi, mkv, webm — max 100MB</p>

        {error && <div className="alert alert-error">{error}</div>}

        {phase && (
          <div style={{ marginBottom: 18, padding: '12px 14px', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
              <span style={{ color: 'var(--text2)' }}>{PHASES[phase]?.label}</span>
              <span style={{ fontWeight: 700, color: phase === 'done' ? 'var(--success)' : 'var(--primary)' }}>{barPct}%</span>
            </div>
            <div className="progress-bar">
              <div className="progress-bar-fill" style={{
                width: `${barPct}%`,
                background: phase === 'done' ? 'var(--success)' : 'var(--primary)',
              }} />
            </div>
            <div className="progress-steps">
              {steps.map((s, i) => (
                <span key={s} className={barPct >= stepPcts[i] ? 'active' : ''}>{s}</span>
              ))}
            </div>
          </div>
        )}

        {sensitivity && (
          <div className={`alert ${sensitivity.status === 'safe' ? 'alert-success' : 'alert-error'}`} style={{ marginBottom: 18 }}>
            <div>
              <strong>Content Analysis: {sensitivity.status.toUpperCase()}</strong>
              <div style={{ fontSize: 12, marginTop: 2 }}>
                Violence: {sensitivity.details?.violence} · Adult: {sensitivity.details?.adult}
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label>Title</label>
          <input placeholder="Enter video title" value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })} required />
          <label>Description</label>
          <textarea rows={3} placeholder="Optional description" value={form.description}
            onChange={e => setForm({ ...form, description: e.target.value })} />
          <label>Category</label>
          <input placeholder="e.g. education, sports" value={form.category}
            onChange={e => setForm({ ...form, category: e.target.value })} />
          <label>Video File</label>
          <input type="file" accept="video/*" onChange={e => setFile(e.target.files[0])} required />
          {file && (
            <p style={{ fontSize: 12, color: 'var(--text3)', marginTop: -10, marginBottom: 14 }}>
              {file.name} — {(file.size / 1024 / 1024).toFixed(1)} MB
            </p>
          )}
          <button className="btn btn-primary btn-full" type="submit" disabled={isWorking}>
            {isWorking ? `${barPct}% — ${PHASES[phase]?.label}` : 'Upload Video'}
          </button>
        </form>
      </div>
    </div>
  );
}
