import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role !== 'admin') {
      navigate('/');
      return;
    }

    api.get('/admin/users')
      .then(res => setUsers(res.data))
      .catch(() => setError('Failed to load users'));
  }, []);

  async function changeRole(userId, newRole) {
    try {
      const res = await api.patch(`/admin/users/${userId}/role`, { role: newRole });
      setUsers(users.map(u => u._id === userId ? res.data : u));
    } catch {
      alert('Failed to update role');
    }
  }

  if (error) return <div className="container"><div className="alert alert-error">{error}</div></div>;

  return (
    <div className="container" style={{ paddingTop: 24 }}>
      <div className="page-header">
        <h2>User Management</h2>
        <span style={{ fontSize: 13, color: 'var(--text3)' }}>{users.length} users</span>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Change Role</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u._id}>
                  <td style={{ fontWeight: 600 }}>{u.name}</td>
                  <td style={{ color: 'var(--text2)' }}>{u.email}</td>
                  <td><span className={`badge badge-${u.role}`}>{u.role}</span></td>
                  <td>
                    {u._id === user._id
                      ? <span style={{ fontSize: 12, color: 'var(--text3)' }}>You</span>
                      : (
                        <select
                          value={u.role}
                          onChange={e => changeRole(u._id, e.target.value)}
                          style={{ width: 'auto', padding: '5px 10px', margin: 0, fontSize: 13 }}
                        >
                          <option value="viewer">viewer</option>
                          <option value="editor">editor</option>
                          <option value="admin">admin</option>
                        </select>
                      )
                    }
                  </td>
                  <td style={{ color: 'var(--text3)', fontSize: 12 }}>
                    {new Date(u.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
