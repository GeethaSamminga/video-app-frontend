import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'editor' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      login(data);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-icon">✦</div>
          <h1>Create account</h1>
          <p>Join VideoApp today</p>
        </div>
        {error && <div className="alert alert-error">{error}</div>}
        <form onSubmit={handleSubmit}>
          <label>Full Name</label>
          <input placeholder="John Doe" value={form.name}
            onChange={e => setForm({ ...form, name: e.target.value })} required />
          <label>Email address</label>
          <input type="email" placeholder="you@example.com" value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })} required />
          <label>Password</label>
          <input type="password" placeholder="Create a password" value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })} required />
          <label>Account type</label>
          <select value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
            <option value="editor">Editor — upload &amp; manage videos</option>
            <option value="viewer">Viewer — watch assigned videos</option>
          </select>
          <button className="btn btn-primary btn-full" type="submit" disabled={loading}
            style={{ marginTop: 4, padding: '11px', fontSize: 15 }}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
